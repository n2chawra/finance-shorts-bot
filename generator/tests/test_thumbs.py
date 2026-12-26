

def test_a_realistic_channel_refuses_a_flat_drawn_thumbnail(tmp_path):
    # Disaster Desk, 2026-11-28: the flat-drawn Colgan cover (./planedraw, no kit) next to the 3D Hyatt one (../../three)
    from renderer import thumbs as th
    rules = {"kits": ["three", "disaster", "doc"], "requireMark": True}
    for vid, kit in (("L-real", "../../three"), ("L-flat", "./planedraw")):
        d = tmp_path / "remotion" / "src" / "videos" / vid
        d.mkdir(parents=True)
        (d / "Thumb.tsx").write_text(f'import {{ X }} from "{kit}";\n', encoding="utf-8")
    custom = {"layout": "custom", "component": "Thumb", "mark": "Continental Connection livery on the tail"}
    assert th.kits_used("L-real", custom, tmp_path) >= {"three"}
    assert th.realism_problems("L-real", [("a", custom)], rules, tmp_path) == []
    flat = th.realism_problems("L-flat", [("a", custom)], rules, tmp_path)
    assert any("realistic kits" in p for p in flat), flat
    assert any("`mark`" in p for p in th.realism_problems("L-real", [("a", {**custom, "mark": ""})], rules, tmp_path))
    assert th.realism_problems("L-flat", [("a", custom)], None, tmp_path) == []   # a channel without the rule
