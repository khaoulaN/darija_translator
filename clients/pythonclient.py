import getpass
import requests

BASE_URL = "http://localhost:8080/translatorservice-1.0-SNAPSHOT/api/translator"


def translate(text, username, password):
    r = requests.post(
        f"{BASE_URL}/translate",
        json={"text": text},
        auth=(username, password),
        timeout=60,
    )
    if r.status_code in (401, 403):
        raise SystemExit("Wrong username or password.")

    try:
        data = r.json()
    except ValueError:
        raise SystemExit(f"Unexpected response ({r.status_code}): {r.text[:200]}")

    if not r.ok:
        raise SystemExit(data.get("error", f"Server error {r.status_code}"))
    return data["translation"]


if __name__ == "__main__":
    username = input("Username: ")
    password = getpass.getpass("Password: ")
    text = input("Text: ")
    print(translate(text, username, password))