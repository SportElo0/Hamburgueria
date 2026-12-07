"""Identidade visual da SmartBall AI para os carrosséis (provisória até a checagem de marca).

Cada post usa a cor da quadra do assunto: grama (Wimbledon), saibro (Roland Garros)
e rápida (US Open, Australian Open e quadras duras). Assunto sem piso definido
(treino, tática geral): alternar grama e saibro, com rápida só para tecnologia e robô.
"""

W, H = 1080, 1350
MARGEM = 88
ARROBA = "@smartball.ai"
MARCA = "SmartBall AI"
SLOGAN = "Entenda a jogada. Pratique a decisão."
CTA_LISTA = ""  # cada post define o seu CTA em slides[-1]["cta_marca"]
LIMA = "#D4EF3F"

QUADRAS = {
    "grama": {
        "nome": "grama",
        "fundo": "#285D37", "faixa": "#2D6640", "titulo": "#FFFFFF", "texto": "#F4EEDF",
        "suave": "#D8E3D2", "pilula_texto": "#1F4A2C",
        "claro": "#F4EEDF", "claro_tinta": "#1F4A2C", "claro_forte": "#285D37",
        "claro_suave": "#55665A", "claro_linha": "#DCCFB3", "claro_barra": "#E2D7BF",
        "caixa": "#1F4A2C", "apagado": "#4E7F5C",
    },
    "saibro": {
        "nome": "saibro",
        "fundo": "#B8501F", "faixa": "#BD5726", "titulo": "#FFFFFF", "texto": "#FFF7EE",
        "suave": "#FCE6D8", "pilula_texto": "#7E3313",
        "claro": "#F7F1E8", "claro_tinta": "#4A2414", "claro_forte": "#A9461A",
        "claro_suave": "#6E5B50", "claro_linha": "#E8D8C6", "claro_barra": "#EADBC9",
        "caixa": "#8E3A14", "apagado": "#D9875F",
    },
    "rapida": {
        "nome": "rapida",
        "fundo": "#0E2A4D", "faixa": "#12325A", "titulo": "#FFFFFF", "texto": "#E6EEF7",
        "suave": "#C9D6E6", "pilula_texto": "#0E2A4D",
        "claro": "#F2F5F8", "claro_tinta": "#0E2A4D", "claro_forte": "#123B6B",
        "claro_suave": "#51657D", "claro_linha": "#D3DCE6", "claro_barra": "#DCE4ED",
        "caixa": "#0A1F3A", "apagado": "#3E5C80",
    },
}


def css_fontes(raiz_rel: str) -> str:
    """@font-face apontando para a pasta fonts/ do projeto (caminho relativo ao HTML)."""
    r = raiz_rel.rstrip("/")
    return f"""
@font-face{{font-family:'Fredoka';font-weight:300 700;font-display:block;src:url('{r}/fonts/fredoka-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}}
@font-face{{font-family:'Fredoka';font-weight:300 700;font-display:block;src:url('{r}/fonts/fredoka-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}}
@font-face{{font-family:'Nunito';font-weight:200 1000;font-display:block;src:url('{r}/fonts/nunito-latin.woff2') format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;}}
@font-face{{font-family:'Nunito';font-weight:200 1000;font-display:block;src:url('{r}/fonts/nunito-latin-ext.woff2') format('woff2');unicode-range:U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF;}}
@font-face{{font-family:'Bodoni Q';font-weight:400 900;font-display:block;src:url('{r}/fonts/bodoni-latin.woff2') format('woff2');}}
"""
