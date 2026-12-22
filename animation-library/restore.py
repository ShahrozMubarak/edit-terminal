"""Copy only verified, missing media from a private source kit into this checkout."""
import argparse
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parent


def restore(group, archive):
    folder = ROOT / group
    assets = json.loads((folder / "media.json").read_text(encoding="utf8"))
    with ZipFile(archive) as z:
        pending = []
        for path, expected in assets.items():
            target = (folder / path).resolve()
            if folder not in target.parents or Path(path).is_absolute():
                raise ValueError("Invalid asset path")
            suffix = "/animation-library/" + group + "/" + path
            hits = [n for n in z.namelist() if ("/" + n).endswith(suffix)]
            if len(hits) != 1:
                raise ValueError(f"Expected one copy of {path} in this kit")
            data = z.read(hits[0])
            if hashlib.sha256(data).hexdigest() != expected:
                raise ValueError(f"Source mismatch for {path}")
            if target.exists():
                if target.read_bytes() != data:
                    raise FileExistsError(f"Preserving your changed {path}. Use a fresh checkout.")
            else:
                pending.append((target, data))
        for target, data in pending:
            target.parent.mkdir(parents=True, exist_ok=True)
            with target.open("xb") as file:
                file.write(data)
    print(f"{group}: verified {len(assets)} files, added {len(pending)}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("group", choices=[name for name in ("ads", "river") if (ROOT / name).is_dir()])
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    restore(args.group, args.archive)
