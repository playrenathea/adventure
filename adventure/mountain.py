"""Deterministic mountain puzzle. Replay the saved actions to derive the board."""
from copy import deepcopy


def require(ok, message="Aksi pendakian tidak valid."):
    if not ok:
        raise ValueError(message)


def capability(raw, roles, skills):
    roles = set(roles)
    mode = "hold" if "Tank" in roles or "Protect" in skills else "dodge" if "Agility" in roles else "normal"
    return {"raw": raw, "mode": mode, "magic": "Magic" in roles, "tie": bool(roles & {"Tank", "Melee"})}


def impact(spec, incoming, boosted=False):
    power = spec["raw"] + int(boosted)
    mode = spec["mode"]
    alive = incoming == 0 or mode == "dodge" or power > incoming or (power == incoming and spec["tie"])
    used = 0 if mode == "dodge" else min(power, incoming)
    residual = 0 if mode == "hold" else incoming - used
    return {"incoming": incoming, "power": power, "remaining": power - used,
            "residual": residual, "alive": alive, "mode": mode}


def preview(board, dice, specs, boosts):
    results = {}
    for col, die in enumerate(dice):
        if die is None:
            continue
        incoming = die
        for slot in (col, col + 5):
            cid = board[slot]
            if cid is not None:
                result = impact(specs[cid], incoming, cid in boosts)
                results[cid] = result
                incoming = result["residual"]
    return results


def replay(party, inventory, seed, specs, actions, rng):
    v = {"phase": "scout", "round": 1, "board": list(party) + [None] * (10-len(party)),
         "dice": [None]*5, "original_dice": [None]*5, "boosts": [], "swaps": [],
         "inventory": dict(inventory), "rng": seed, "rounds": [], "specs": specs}
    def spend(key):
        require(v["inventory"][key] > 0, "Bekal tidak cukup.")
        v["inventory"][key] -= 1
    def roll(col):
        value = rng(v, 6) + 1
        v["dice"][col] = v["original_dice"][col] = value
    def index(i, maximum):
        require(type(i) is int and 0 <= i < maximum)
        return i
    for op in actions:
        require(isinstance(op, dict))
        kind, phase = op.get("kind"), v["phase"]
        board, dice, boosts, swaps = (v[k] for k in ("board","dice","boosts","swaps"))
        if kind == "scout" and phase == "scout":
            col = index(op.get("col"),5)
            require(dice[col] is None)
            spend("information"); roll(col)
        elif kind == "form" and phase == "scout":
            v["phase"] = "form"
        elif kind == "move" and phase == "form":
            a,b = index(op.get("a"),10),index(op.get("b"),10)
            require(a != b and board[a] is not None)
            board[a],board[b] = board[b],board[a]
        elif kind == "boost" and phase == "form":
            cid = op.get("id")
            require(cid is not None and cid in board)
            if cid in boosts:
                boosts.remove(cid); v["inventory"]["potion"] += 1
            else:
                spend("potion"); boosts.append(cid)
        elif kind == "roll" and phase == "form":
            for col in range(5):
                if dice[col] is None: roll(col)
            v["phase"] = "adapt"
        elif kind == "swap" and phase == "adapt":
            cid, target = op.get("id"), index(op.get("col"),5)
            require(cid is not None and cid in board and specs[cid]["magic"] and not any(s["id"]==cid for s in swaps))
            source = board.index(cid)%5
            require(source!=target)
            spend("potion")
            dice[source],dice[target]=dice[target],dice[source]
            swaps.append({"id":cid,"a":source,"b":target})
        elif kind == "undo" and phase == "adapt":
            require(bool(swaps))
            swap=swaps.pop();a,b=swap["a"],swap["b"]
            dice[a],dice[b]=dice[b],dice[a]
            v["inventory"]["potion"]+=1
        elif kind == "resolve" and phase == "adapt":
            results=preview(board,dice,specs,boosts)
            v["rounds"].append(deepcopy({"board":board,"dice":dice,"original_dice":v["original_dice"],"boosts":boosts,"swaps":swaps,"results":results}))
            v["phase"]="result"
        elif kind == "next" and phase == "result":
            results=v["rounds"][-1]["results"]
            for i,cid in enumerate(board):
                if cid is not None and not results[cid]["alive"]: board[i]=None
            if v["round"]==2 or not any(board):
                v["phase"]="done"
            else:
                v.update(round=2,phase="scout",dice=[None]*5,original_dice=[None]*5,boosts=[],swaps=[])
        else:
            raise ValueError("Tahap pendakian tidak tersedia.")
    v["preview"]=preview(v["board"],v["dice"],specs,v["boosts"])
    if v["phase"]=="done": v["preview"]={}
    return v
