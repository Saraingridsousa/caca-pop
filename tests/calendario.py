"""Teste opcional de arquivo em Chromium; use o servidor local do README."""
import os
import re
from playwright.sync_api import sync_playwright, expect

URL = os.getenv("CACAPOP_URL", "http://127.0.0.1:8000/")
with sync_playwright() as playwright:
    navegador = playwright.chromium.launch(executable_path=os.getenv("CHROME_BIN"),
                                           args=["--no-sandbox", "--disable-dev-shm-usage"])
    contexto = navegador.new_context(viewport={"width": 390, "height": 844},
                                     has_touch=True, is_mobile=True)
    pagina = contexto.new_page()
    pagina.clock.install(time="2026-12-10T18:00:00Z")
    falhas = []
    pagina.on("pageerror", lambda erro: falhas.append(str(erro)))
    pagina.goto(URL)
    pagina.evaluate("""async () => {
        const { criarGrade } = await import('./jogo.mjs');
        const caminho = criarGrade('2026-12-10').words[0].caminho;
        localStorage.setItem('cacapop:v1:partida',JSON.stringify({
            data:'2026-12-10', achados:[[caminho[0],caminho.at(-1)]]
        }));
    }""")
    pagina.reload()
    expect(pagina.locator("#data")).to_have_attribute("datetime", "2026-12-10")
    expect(pagina.locator("#total")).to_have_text("1/10")
    expect(pagina.locator("#tabuleiro")).to_be_visible()
    assert pagina.locator("#tabuleiro").bounding_box()["width"] >= 350
    assert pagina.locator("#tabuleiro").bounding_box()["y"] < pagina.locator("#palavras").bounding_box()["y"]
    pagina.get_by_role("button", name="Calendário", exact=True).tap()
    calendario = pagina.get_by_role("dialog", name="Edições anteriores")
    expect(calendario).to_be_visible()
    expect(calendario.get_by_role("button", name=re.compile("10 de dezembro de 2026"))).to_have_accessible_name(re.compile("Em andamento, 1 de 10"))
    expect(calendario.get_by_role("button", name=re.compile("11 de dezembro de 2026"))).to_have_count(0)
    calendario.get_by_role("button", name=re.compile("8 de dezembro de 2026")).tap()
    expect(calendario).not_to_be_visible()
    expect(pagina.locator("#data")).to_have_attribute("datetime", "2026-12-08")
    expect(pagina.locator("#total")).to_have_text("0/10")
    expect(pagina.locator(".cell")).to_have_count(169)
    caminho = pagina.evaluate("""async () => {
        const { criarGrade } = await import('./jogo.mjs');
        return criarGrade('2026-12-08').words[0].caminho;
    }""")
    for i in (caminho[0], caminho[-1]):
        pagina.locator(f'[data-celula="{i}"]').tap()
    expect(pagina.locator("#total")).to_have_text("1/10")
    pagina.reload()
    expect(pagina.locator("#data")).to_have_attribute("datetime", "2026-12-08")
    expect(pagina.locator("#total")).to_have_text("1/10")
    pagina.get_by_role("button", name="Voltar para hoje").tap()
    expect(pagina.locator("#data")).to_have_attribute("datetime", "2026-12-10")
    expect(pagina.locator("#total")).to_have_text("1/10")
    pagina.get_by_role("button", name="Calendário", exact=True).tap()
    expect(calendario.get_by_role("button", name=re.compile("8 de dezembro de 2026"))).to_have_accessible_name(re.compile("1 de 10"))
    if os.getenv("CAPTURAR"):
        pagina.screenshot(path="/tmp/caca-v2-browser/calendario.png")
    calendario.get_by_role("button",name="Fechar calendário").tap()
    assert pagina.evaluate("document.documentElement.clientWidth===document.documentElement.scrollWidth")
    if os.getenv("CAPTURAR"):
        pagina.evaluate("scrollTo(0,0)")
        pagina.screenshot(path="/tmp/caca-v2-browser/tabuleiro.png",full_page=True)
    assert not falhas, falhas
    print("OK: menu de datas, passado, dia atual, persistência, link e ausência de datas futuras.")
    contexto.close()
    navegador.close()
