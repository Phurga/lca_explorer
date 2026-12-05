"""Databases whose technosphere is not square (multi-output processes not allocated, products made by several
processes): built and opened as a block of nodes, not calculable (no scores), browsed with their direct impacts
(needs Brightway)."""

import numpy as np
import pytest
import scipy.sparse as sp

from lca_viewer import project_cache
from lca_viewer.model import NotCalculable

GWP, CH4 = ("toy", "gwp"), ("toy", "ch4")
METHODS = [GWP, CH4]


@pytest.fixture
def project(tmp_path):
    """bio; undefined: two farms making milk (one with manure as a co-product), a dairy making cheese and whey from
    milk, with separate product nodes (3 processes, 4 products); fg: a calculable database beside it."""
    pytest.importorskip("bw2calc")
    import bw2data as bd
    from bw2data.tests import _close_sqlite_handles

    bd.config.dont_warn = True
    bd.config.is_test = True
    _close_sqlite_handles()
    bd.projects.change_base_directories(base_dir=tmp_path, base_logs_dir=tmp_path, project_name="toy",
                                        update=False)
    bd.projects._is_temp_dir = True
    bd.Database("bio").write({
        ("bio", "co2"): {"name": "Carbon dioxide", "categories": ("air",), "unit": "kilogram", "type": "emission"},
        ("bio", "ch4"): {"name": "Methane", "categories": ("air",), "unit": "kilogram", "type": "emission"},
    })

    def exchange(db, code, amount, kind):
        return {"input": (db, code), "amount": amount, "type": kind}

    def process(name, made, taken, emitted):
        return {"name": name, "location": "FR", "unit": "kilogram", "type": "process",
                "exchanges": [*(exchange("undefined", p, a, "production") for p, a in made),
                              *(exchange("undefined", p, a, "technosphere") for p, a in taken),
                              *(exchange("bio", f, a, "biosphere") for f, a in emitted)]}

    data = {("undefined", p): {"name": p, "unit": "kilogram", "type": "product"}
            for p in ("milk", "manure", "cheese", "whey")}
    data[("undefined", "farm-a")] = process("farm a", [("milk", 1.0), ("manure", 3.0)], [],
                                            [("co2", 2.0), ("ch4", 0.1)])
    data[("undefined", "farm-b")] = process("farm b", [("milk", 2.0)], [], [("co2", 1.0)])
    data[("undefined", "dairy")] = process("dairy", [("cheese", 1.0), ("whey", 5.0)], [("milk", 7.5)],
                                           [("co2", 0.5)])
    bd.Database("undefined").write(data)
    bd.Database("fg").write({("fg", "bread"): {
        "name": "bread", "reference product": "bread", "location": "FR", "unit": "kilogram", "type": "process",
        "exchanges": [exchange("fg", "bread", 1.0, "production"), exchange("bio", "co2", 0.3, "biosphere")]}})
    bd.Method(GWP).register(unit="kg CO2-eq")
    bd.Method(GWP).write([(("bio", "co2"), 1.0), (("bio", "ch4"), 28.0)])
    bd.Method(CH4).register(unit="kg CH4")
    bd.Method(CH4).write([(("bio", "ch4"), 1.0)])
    yield tmp_path
    _close_sqlite_handles()


def built(project):
    cache = project / "cache"
    messages = []
    project_cache.build("toy", None, METHODS, cache, log=messages.append)
    model = project_cache.load(cache)
    at = {(d, c): k for k, (d, c) in enumerate(zip(model.activities["database"], model.activities["code"]))}
    return model, {c: at[("undefined", c)] for d, c in at if d == "undefined"} | {"bread": at[("fg", "bread")]}, messages


def test_the_project_builds_and_opens(project):
    model, at, messages = built(project)
    assert any("undefined: not calculable" in m for m in messages)
    assert project_cache.status(project / "cache")["built"]
    info = project_cache.read_project(project / "cache")
    assert {tuple(r["databases"]): r["calculable"] for r in info["segments"]} == {("undefined",): False, ("fg",): True}
    # its nodes: the processes (columns of its matrix), then the products
    undefined = model.activities["database"] == "undefined"
    assert undefined.sum() == 7
    assert sorted(model.activities["node_type"][undefined]) == ["process"] * 3 + ["product"] * 4
    assert model.activities["reference_product"].iat[at["farm-a"]] == "milk"  # its first production exchange
    assert model.activities["reference_product"].iat[at["dairy"]] == "cheese"
    assert not model.calculable[undefined.to_numpy()].any() and model.calculable[at["bread"]]
    # no scores, but those of the calculable database are there
    assert np.isnan(model.G[undefined.to_numpy()]).all()
    np.testing.assert_allclose(model.G[at["bread"]], [0.3, 0.0])


def test_its_nodes_read_as_a_graph(project):
    model, at, _ = built(project)
    A = sp.csc_matrix(model.A)
    assert A[at["milk"], at["dairy"]] == -7.5  # an input of the dairy
    # per unit of a product, how much of each process making it (in units of its reference product)
    assert A[at["farm-a"], at["milk"]] == -1.0 and A[at["farm-b"], at["milk"]] == -1.0
    assert A[at["dairy"], at["cheese"]] == -1.0 and A[at["dairy"], at["whey"]] == -0.2
    assert A[at["farm-a"], at["manure"]] == pytest.approx(-1 / 3)
    np.testing.assert_array_equal(model.diagonal[[at[c] for c in ("farm-a", "milk", "dairy", "whey")]], 1.0)
    assert model.diagonal[at["farm-b"]] == 2.0  # its reference product: a process row is in units of it
    # its exchanges, production of the co-products included, on the rows of their nodes
    exchanges = {(e["type"], e["row"]): e["amount"] for e in model.exchange_details(at["dairy"])}
    assert exchanges[("production", at["cheese"])] == 1.0 and exchanges[("production", at["whey"])] == 5.0
    assert exchanges[("technosphere", at["milk"])] == 7.5


def test_direct_impacts(project):
    """One column of B times the factors, nothing solved: also for the processes that are not calculable."""
    model, at, _ = built(project)
    np.testing.assert_allclose(model.direct(at["farm-a"]), [2.0 + 0.1 * 28, 0.1])
    np.testing.assert_allclose(model.direct(at["farm-b"]), [1.0, 0.0])
    np.testing.assert_allclose(model.direct(at["dairy"]), [0.5, 0.0])
    np.testing.assert_allclose(model.direct(at["milk"]), [0.0, 0.0])  # a product: no exchanges with nature
    np.testing.assert_allclose(model.direct_impacts()[:, at["bread"]], [0.3, 0.0])


def test_supply_chains_of_the_others_still_solve(project):
    model, at, _ = built(project)
    with pytest.raises(NotCalculable):
        model.supply(at["dairy"])
    s = model.supply(at["bread"], 2.0)
    assert s[at["bread"]] == 2.0 and np.count_nonzero(s) == 1


def test_the_app(project):
    pytest.importorskip("httpx")
    from fastapi.testclient import TestClient

    from lca_viewer.server import create_app

    model, at, _ = built(project)
    client = TestClient(create_app(model))
    assert client.get("/api/info").json()["not_calculable"] == ["undefined"]
    dairy = at["dairy"]
    rows = client.post("/api/rows", json={"root": [dairy], "expanded": [str(dairy)], "methods": [0, 1]}).json()["rows"]
    root = rows[0]
    assert root["meta"]["calculable"] is False and root["meta"]["node_type"] == "process"
    assert root["impacts"] == [None, None] and root["direct"] == [0.5, 0.0]
    milk = next(r for r in rows if r["kind"] == "process" and r["meta"]["index"] == at["milk"])
    assert milk["amount"] == 7.5 and milk["impacts"] == [None, None] and milk["meta"]["node_type"] == "product"
    direct = next(r for r in rows if r["kind"] == "direct")
    assert direct["impacts"] == [0.5, 0.0]
    # the processes making the milk, and those using it
    rows = client.post("/api/rows", json={"root": [at["milk"]], "expanded": [str(at["milk"])]}).json()["rows"]
    assert {r["meta"]["index"]: r["amount"] for r in rows[1:] if r["kind"] == "process"} == {at["farm-a"]: 1.0,
                                                                                           at["farm-b"]: 1.0}
    users = client.get(f"/api/activity/{at['milk']}/users").json()
    assert [u["index"] for u in users["users"]] == [dairy] and users["users"][0]["per_unit"] == 7.5
    farm_b = client.get(f"/api/activity/{at['farm-b']}").json()
    assert farm_b["direct_per_unit"] == 0.5  # per kg of its milk
    one = client.get(f"/api/activity/{at['farm-a']}").json()
    assert one["cumulative_per_unit"] is None and one["direct_per_unit"] == pytest.approx(4.8)
    panel = client.get(f"/api/activity/{at['farm-a']}/characterisation").json()
    assert panel["totals"]["cumulative"] == [None, None] and panel["totals"]["direct"] == pytest.approx([4.8, 0.1])
    # what needs its supply chain says why it has none
    answer = client.post("/api/global", json={"root": dairy, "groups": {}})
    assert answer.status_code == 409 and "not calculable" in answer.json()["detail"]
    # the calculable database beside it, as before
    bread = client.post("/api/rows", json={"root": [at["bread"]]}).json()["rows"][0]
    assert bread["impacts"] == pytest.approx([0.3]) and bread["direct"] == pytest.approx([0.3])
    assert "calculable" not in bread["meta"]
