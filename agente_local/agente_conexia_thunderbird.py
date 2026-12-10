import os
import glob
import mailbox
import re
from datetime import datetime
from dotenv import load_dotenv
from supabase import create_client
from playwright.sync_api import sync_playwright

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL", "https://tqrfuktulzatqqridfur.supabase.co")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")

CONEXIA_PORTALS = {
    "PROVINCIA": "[https://provart.conexia.com.ar:8443/ProvinciaWeb/app/Main.py](https://provart.conexia.com.ar:8443/ProvinciaWeb/app/Main.py)",
    "PREVENCION": "[https://prevencionart.conexia.com.ar/PrevencionART/app/Main.py](https://prevencionart.conexia.com.ar/PrevencionART/app/Main.py)",
    "SEGUNDA": "[https://lasegunda.conexia.com.ar/La_Segunda_Web/init.do](https://lasegunda.conexia.com.ar/La_Segunda_Web/init.do)",
}

def detectar_canal(art_nombre: str) -> str:
    art_u = (art_nombre or "").upper()
    if "PROVINCIA" in art_u:
        return "CONEXIA_PROVINCIA"
    if "PREVENCION" in art_u or "PREVENCIÓN" in art_u:
        return "CONEXIA_PREVENCION"
    if "SEGUNDA" in art_u and "ART" in art_u:
        return "CONEXIA_SEGUNDA"
    return "THUNDERBIRD"

def buscar_en_thunderbird(dni: str, siniestro: str, profesional: str) -> dict | None:
    appdata = os.getenv("APPDATA", "")
    base_dir = os.getenv("THUNDERBIRD_PROFILE_DIR") or os.path.join(appdata, "Thunderbird", "Profiles")
    if not os.path.isdir(base_dir):
        return None

    doc_tokens = [t for t in re.split(r"\W+", (profesional or "").upper()) if len(t) >= 4 and t not in ("DRA", "MÉDICO", "MEDICO")]
    patterns = [p for p in [dni, siniestro] if p]

    for root, _, files in os.walk(base_dir):
        for fname in files:
            if fname.endswith(".msf") or "." in fname:
                continue
            fpath = os.path.join(root, fname)
            try:
                mbox = mailbox.mbox(fpath)
                for msg in mbox:
                    subject = str(msg.get("subject", ""))
                    date_hdr = str(msg.get("date", ""))
                    body = ""
                    if msg.is_multipart():
                        for part in msg.walk():
                            if part.get_content_type() == "text/plain":
                                payload = part.get_payload(decode=True)
                                if payload:
                                    body += payload.decode("utf-8", errors="ignore")
                    else:
                        payload = msg.get_payload(decode=True)
                        if payload:
                            body = payload.decode("utf-8", errors="ignore")
                    full = f"{subject}\n{body}".upper()
                    if any(pat.upper() in full for pat in patterns):
                        if not doc_tokens or any(tok in full for tok in doc_tokens) or "EVOLUCION" in full or "INFORME" in full:
                            return {
                                "encontrado": True,
                                "detalle": f"Thunderbird ({fname}) · Asunto: {subject[:60]} ({date_hdr[:22]})",
                            }
            except Exception:
                continue
    return None

def verificar_en_conexia(page, portal_url: str, dni: str, profesional: str) -> dict | None:
    page.goto(portal_url, wait_until="domcontentloaded", timeout=30000)
    # Si pide login manual la primera vez, esperar a que el usuario inicie sesión
    if "login" in page.url.lower():
        print(f"Iniciá sesión manualmente en {portal_url} y presioná Enter en la consola...")
        input()
    page.wait_for_timeout(1500)
    # Navegar a Consultas -> Siniestros del trabajador
    try:
        page.get_by_text("Consultas", exact=False).first.click(timeout=5000)
        page.get_by_text("Siniestros del trabajador", exact=False).first.click(timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(1000)
    inputs = page.locator("input[type='text']")
    if inputs.count() > 0:
        inputs.first.fill(dni)
    try:
        page.get_by_role("button", name=re.compile("Consultar", re.I)).click(timeout=5000)
    except Exception:
        pass
    page.wait_for_timeout(2000)
    body_text = page.inner_text("body").upper()
    doc_tokens = [t for t in re.split(r"\W+", (profesional or "").upper()) if len(t) >= 4 and t not in ("DRA", "MÉDICO", "MEDICO")]
    if any(tok in body_text for tok in doc_tokens):
        return {
            "encontrado": True,
            "detalle": f"Conexia ({datetime.now().strftime('%d/%m/%Y %H:%M')}) · Evolución detectada ({profesional})",
        }
    return None

def main():
    if not SUPABASE_KEY:
        print("Configurá SUPABASE_SERVICE_ROLE_KEY en .env antes de ejecutar.")
        return
    sb = create_client(SUPABASE_URL, SUPABASE_KEY)
    res_esp = sb.table("controles_especialistas").select("*").neq("estado", "EVOLUCION CARGADA").execute()
    res_ing = sb.table("ingresos").select("nro_siniestro, dni, art, apellido_nombre").is_("deleted_at", "null").execute()
    ing_map = {r["nro_siniestro"]: r for r in (res_ing.data or [])}

    pendientes = res_esp.data or []
    print(f"Controles pendientes a verificar: {len(pendientes)}")

    with sync_playwright() as p:
        browser = p.chromium.launch_persistent_context("./perfil_conexia", headless=False)
        page = browser.new_page()

        for item in pendientes:
            ing = ing_map.get(item.get("nro_siniestro"), {})
            dni = (ing.get("dni") or "").strip()
            art = ing.get("art") or ""
            canal = detectar_canal(art)
            resultado = None

            if canal.startswith("CONEXIA") and dni:
                key = canal.split("_")[1]
                resultado = verificar_en_conexia(page, CONEXIA_PORTALS[key], dni, item.get("profesional", ""))
            elif canal == "THUNDERBIRD":
                resultado = buscar_en_thunderbird(dni, item.get("nro_siniestro", ""), item.get("profesional", ""))

            if resultado and resultado.get("encontrado"):
                nueva_obs = " · ".join(filter(None, [item.get("observaciones"), resultado["detalle"]]))
                sb.table("controles_especialistas").update({
                    "estado": "EVOLUCION CARGADA",
                    "observaciones": nueva_obs,
                }).eq("id", item["id"]).execute()
                print(f"[OK] {ing.get('apellido_nombre')} ({dni}) -> {resultado['detalle']}")

        browser.close()

if __name__ == "__main__":
    main()
