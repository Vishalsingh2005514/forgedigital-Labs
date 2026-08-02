import streamlit as st
import os
import base64

st.set_page_config(
    page_title="ForgeDigital.Labs | Premium Software & Digital Agency",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Hide Streamlit chrome: header, footer, menu
st.markdown("""
    <style>
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        header {visibility: hidden;}
        .block-container {
            padding-top: 0rem !important;
            padding-bottom: 0rem !important;
            padding-left: 0rem !important;
            padding-right: 0rem !important;
            max-width: 100% !important;
        }
        iframe {
            border: none !important;
            width: 100% !important;
        }
    </style>
""", unsafe_allow_html=True)


def get_image_base64(path):
    if os.path.exists(path):
        with open(path, "rb") as f:
            return f"data:image/png;base64,{base64.b64encode(f.read()).decode()}"
    return ""


def build_full_html():
    with open("index.html", "r", encoding="utf-8") as f:
        html = f.read()

    # Inline CSS
    if os.path.exists("style.css"):
        with open("style.css", "r", encoding="utf-8") as f:
            css = f.read()
        html = html.replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>')

    # Inline JS
    if os.path.exists("script.js"):
        with open("script.js", "r", encoding="utf-8") as f:
            js = f.read()
        html = html.replace('<script src="script.js"></script>', f'<script>{js}</script>')

    # Inline images as base64 data URIs
    replacements = {
        'assets/images/hero_bg.png':      get_image_base64("assets/images/hero_bg.png"),
        'assets/images/team_meeting.png': get_image_base64("assets/images/team_meeting.png"),
        'assets/images/coding.png':       get_image_base64("assets/images/coding.png"),
        'assets/images/ai.png':           get_image_base64("assets/images/ai.png"),
    }
    for path, data_uri in replacements.items():
        if data_uri:
            html = html.replace(path, data_uri)

    return html


full_html = build_full_html()
st.iframe(full_html, height=2200)
