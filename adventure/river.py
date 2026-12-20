"""Pure, deterministic planning; the domain commits the single set of dice rolls."""
def require(ok, message):
    if not ok:
        raise ValueError(message)


def role_options(roles):
    roles = set(roles)
    cross = 0 if roles & {"Tank", "Melee", "Agility"} else 1 if "Magic" in roles else None
    carry = 0 if roles & {"Tank", "Support"} else 1 if "Magic" in roles else None
    info = 1 if roles == {"Ranged"} else 2 if "Ranged" in roles else 3
    return cross, carry, "Tank" not in roles, info


def preview(party, inventory, roles, plan, *, safe=(), used=(), eligible=None, drifting=()):
    require(isinstance(plan, list) and len(plan) <= len(party), "Rencana penyeberangan tidak valid.")
    crossed, used = set(safe), set(used)
    eligible = set(party if eligible is None else eligible)
    drifting = set(drifting)
    remaining = dict(inventory)
    specs = {cid: role_options(roles(cid)) for cid in party}
    for op in plan:
        require(isinstance(op, dict) and set(op) == {"kind", "actor", "target"}, "Aksi sungai tidak valid.")
        kind, actor, target = op["kind"], op["actor"], op["target"]
        require(isinstance(actor, str) and isinstance(target, str) and actor in specs and target in specs and target not in crossed and target in eligible, "Pilih anggota yang dapat menyeberang.")
        cross, carry, _, info = specs[actor]
        if kind == "information":
            require(actor == target, "Pilih satu anggota.")
            resource, cost = "information", info
        elif kind in ("cross", "carry"):
            base = cross if kind == "cross" else carry
            require(base is not None and (kind != "carry" or actor not in drifting), "Role tidak dapat melakukan aksi ini.")
            require((kind == "cross" and actor == target) or (kind == "carry" and actor != target and specs[target][2]), "Target tidak dapat diseberangkan.")
            resource, cost = "potion", base + int(actor in used)
            used.add(actor)
        else:
            raise ValueError("Aksi sungai tidak dikenal.")
        require(remaining[resource] >= cost, "Resource tidak cukup.")
        remaining[resource] -= cost
        crossed.add(target)
    options = {}
    for cid in party:
        cross, carry, helpable, info = specs[cid]
        refresh = int(cid in used)
        targets = [i for i in party if i != cid and i in eligible and i not in crossed and specs[i][2]]
        cross_cost = None if cross is None or cid in crossed or cid not in eligible else cross + refresh
        carry_cost = None if carry is None or cid in drifting else carry + refresh
        options[cid] = {
            "crossed": cid in crossed, "used": bool(refresh),
            "can_act": cross is not None or carry is not None,
            "helpable": helpable, "cross_cost": cross_cost,
            "carry_cost": carry_cost, "targets": targets if carry_cost is not None else [],
            "information_cost": None if cid in crossed or cid not in eligible else info,
        }
    return {"used": [i for i in party if i in used], "crossed": [i for i in party if i in crossed],
            "waiting": [i for i in party if i not in crossed],
            "options": options, "inventory": remaining,
            "cost": {k: inventory[k] - remaining[k] for k in inventory if inventory[k] != remaining[k]},
            "undo": bool(plan), "can_progress": any(
                (o["cross_cost"] is not None and o["cross_cost"] <= remaining["potion"]) or
                (o["carry_cost"] is not None and o["targets"] and o["carry_cost"] <= remaining["potion"]) or
                (o["information_cost"] is not None and o["information_cost"] <= remaining["information"])
                for o in options.values())}
