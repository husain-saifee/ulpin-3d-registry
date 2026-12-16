import pytest

from scripts.prefetch_osm import _parse_levels, main


def test_parse_levels_handles_non_finite_and_out_of_range_tags():
    assert _parse_levels({"building:levels": "5"}) == 5
    assert _parse_levels({"building:levels": "inf"}) is None
    assert _parse_levels({"building:levels": "nan"}) is None
    assert _parse_levels({"building:levels": "150"}) is None


def test_cli_rejects_invalid_limit(monkeypatch, capsys):
    monkeypatch.setattr("sys.argv", ["prefetch_osm.py", "--limit", "0"])
    with pytest.raises(SystemExit) as exc:
        main()
    assert exc.value.code == 2
    assert "--limit" in capsys.readouterr().err


def test_cli_rejects_inverted_bbox(monkeypatch, capsys):
    monkeypatch.setattr("sys.argv", ["prefetch_osm.py", "--bbox", "13.0", "77.6", "12.9", "77.5"])
    with pytest.raises(SystemExit) as exc:
        main()
    assert exc.value.code == 2
    assert "--bbox" in capsys.readouterr().err
