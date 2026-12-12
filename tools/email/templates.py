"""Genera i template email di Supabase Auth nello stile di paroloop.com.
Uso: python3 tools/email/templates.py  → supabase/templates/*.html + supabase/templates/anteprima.html
Le immagini stanno su https://paroloop.com/img/email/ (sito/public/img/email, generate da immagini.mjs).
Si incollano in Supabase › Authentication › Emails › Templates (oggetto + corpo)."""
import html, pathlib, re

IMG = 'https://paroloop.com/img/email'
INK, MUTED, CREAM, CTA, BLUE = '#2A2438', '#5A5368', '#FFF8EE', '#FFB547', '#1F6FB2'
HEAD = "'Baloo 2', 'Arial Rounded MT Bold', 'Trebuchet MS', Arial, sans-serif"
BODY = "Nunito, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"

def button(url, label):
    return f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto 6px">
<tr><td align="center" bgcolor="{CTA}" style="border:3px solid {INK};border-bottom-width:6px;border-radius:999px">
<a href="{url}" target="_blank" style="display:inline-block;padding:14px 34px;font-family:{BODY};font-size:18px;font-weight:800;line-height:1.2;color:{INK};text-decoration:none;border-radius:999px">{label}</a>
</td></tr></table>'''

def code_box(token):
    return f'''<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:8px auto 6px">
<tr><td align="center" bgcolor="{CREAM}" style="border:3px dashed {INK};border-radius:18px;padding:14px 30px;font-family:{HEAD};font-size:34px;font-weight:800;letter-spacing:8px;color:{INK}">{token}</td></tr></table>'''

def page(preheader, title, intro, action, after, en_ru, link=None):
    fallback = '' if not link else f'''<p style="margin:18px 0 0;font-size:13px;line-height:1.5;color:{MUTED}">Il pulsante non funziona? Copia questo indirizzo nel browser:<br>
<a href="{link}" style="color:{BLUE};word-break:break-all">{link}</a></p>'''
    return f'''<!DOCTYPE html>
<html lang="it" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>{html.escape(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&amp;family=Nunito:wght@400;800&amp;display=swap" rel="stylesheet">
<style>
  body {{ margin:0; padding:0; background:{CREAM}; }}
  a {{ color:{BLUE}; }}
  @media (max-width:620px) {{ .card {{ border-radius:20px !important; }} .pad {{ padding:26px 20px !important; }} h1 {{ font-size:27px !important; }} }}
</style>
</head>
<body style="margin:0;padding:0;background:{CREAM}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:{CREAM}">{preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="{CREAM}" style="background:{CREAM}">
<tr><td align="center" style="padding:24px 12px 32px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px">
    <tr><td align="center" style="padding:0 0 14px">
      <a href="https://paroloop.com" target="_blank"><img src="{IMG}/intestazione.png" width="280" height="48" alt="Paroloop" style="display:block;border:0;width:280px;max-width:100%;height:auto;font-family:{HEAD};font-size:30px;font-weight:800;color:{INK}"></a>
    </td></tr>
    <tr><td class="card" bgcolor="#ffffff" style="background:#ffffff;border:4px solid {INK};border-radius:28px;overflow:hidden">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr><td class="pad" style="padding:34px 38px 26px;font-family:{BODY};font-size:17px;line-height:1.55;color:{INK}">
          <h1 style="margin:0 0 14px;font-family:{HEAD};font-size:31px;font-weight:800;line-height:1.12;color:{INK}">{title}</h1>
          {intro}
          {action}
          {after}
          {fallback}
          <p style="margin:20px 0 0;padding-top:14px;border-top:2px dashed #E6DFD3;font-size:13px;line-height:1.5;color:{MUTED}">{en_ru}</p>
        </td></tr>
        <tr><td align="center" style="padding:0 0 4px"><img src="{IMG}/amici.png" width="560" alt="Gli amici dell'isola di Paroloop" style="display:block;border:0;width:100%;max-width:560px;height:auto"></td></tr>
      </table>
    </td></tr>
    <tr><td align="center" style="padding:20px 10px 0;font-family:{BODY};font-size:13px;line-height:1.6;color:{MUTED}">
      <b style="font-family:{HEAD};font-size:16px;color:{INK}">Paroloop</b> · Due lingue, una famiglia<br>
      <a href="https://paroloop.com" style="color:{MUTED}">paroloop.com</a> · <a href="mailto:info@paroloop.com" style="color:{MUTED}">info@paroloop.com</a><br>
      Hai ricevuto questa email perché qualcuno l’ha chiesta con il tuo indirizzo su Paroloop.
    </td></tr>
  </table>
</td></tr>
</table>
</body>
</html>
'''

P = lambda t: f'<p style="margin:0 0 16px">{t}</p>'
small = lambda t: f'<p style="margin:14px 0 0;font-size:14px;line-height:1.5;color:{MUTED};text-align:center">{t}</p>'
APP = 'https://app.paroloop.com/accesso'
# link sul dominio del portale (pagina /accesso → verifyOtp) invece del lungo indirizzo supabase.co
L = lambda t: APP + '?token_hash={{ .TokenHash }}&type=' + t

T = {
  'magic_link': ('Il tuo link per entrare in Paroloop', page(
      'Un tocco e sei dentro: il link vale 1 ora.',
      'Ecco il tuo link per entrare',
      P('Tocca il pulsante qui sotto e sei subito dentro Paroloop, con le tue carte, i libri e il percorso. Niente password da ricordare.'),
      button(L('email'), 'Entra in Paroloop'),
      small('Il link vale <b>1 ora</b> e si usa una volta sola.<br>Se non hai chiesto tu di entrare, ignora questa email: il tuo account resta al sicuro.'),
      'EN · Tap the button to sign in to Paroloop. The link works once, for 1 hour.<br>RU · Нажмите на кнопку, чтобы войти в Paroloop. Ссылка действует 1 час и только один раз.',
      L('email'))),
  'confirmation': ('Ti diamo il benvenuto in Paroloop: conferma la tua email', page(
      'Un ultimo passo e il tuo account Paroloop è pronto.',
      'Ti diamo il benvenuto sull’isola di Paroloop!',
      P('Che bello averti qui. Conferma la tua email con il pulsante qui sotto: l’account è pronto e puoi creare i profili di chi impara, da solo o in famiglia.'),
      button(L('email'), 'Conferma ed entra'),
      small('Il link vale <b>1 ora</b>. Se non ti sei registrato tu, ignora questa email: senza conferma non viene creato nulla.'),
      'EN · Welcome! Tap the button to confirm your email and start.<br>RU · Добро пожаловать! Нажмите на кнопку, чтобы подтвердить адрес и начать.',
      L('email'))),
  'invite': ('Ti hanno invitato su Paroloop', page(
      'Accetta l’invito e impara le lingue anche in famiglia.',
      'Hai un invito per Paroloop!',
      P('Qualcuno ti ha invitato su Paroloop, dove si imparano le lingue con le storie illustrate, le carte delle parole e un percorso fino al livello A1. Accetta l’invito per creare il tuo account.'),
      button(L('invite'), 'Accetta l’invito'),
      small('Se non ti aspettavi questo invito, puoi semplicemente ignorare questa email.'),
      'EN · You have been invited to Paroloop. Tap the button to accept.<br>RU · Вас пригласили в Paroloop. Нажмите на кнопку, чтобы принять приглашение.',
      L('invite'))),
  'email_change': ('Conferma il nuovo indirizzo email', page(
      'Conferma il cambio di email del tuo account Paroloop.',
      'Confermi la nuova email?',
      P('Hai chiesto di cambiare l’email del tuo account Paroloop da <b>{{ .Email }}</b> a <b>{{ .NewEmail }}</b>. Conferma con il pulsante qui sotto.'),
      button(L('email_change'), 'Conferma la nuova email'),
      small('Se non hai chiesto tu il cambio, ignora questa email e scrivici a info@paroloop.com.'),
      'EN · Tap the button to confirm your new email address.<br>RU · Нажмите на кнопку, чтобы подтвердить новый адрес.',
      L('email_change'))),
  'recovery': ('Rientra nel tuo account Paroloop', page(
      'Il link per rientrare nel tuo account vale 1 ora.',
      'Rientra nel tuo account',
      P('Hai chiesto di recuperare l’accesso a Paroloop. Tocca il pulsante per rientrare.'),
      button(L('recovery'), 'Rientra in Paroloop'),
      small('Il link vale <b>1 ora</b>. Se non l’hai chiesto tu, ignora questa email.'),
      'EN · Tap the button to get back into your Paroloop account.<br>RU · Нажмите на кнопку, чтобы снова войти в аккаунт Paroloop.',
      L('recovery'))),
  'reauthentication': ('Il tuo codice di conferma Paroloop', page(
      'Il tuo codice di conferma Paroloop.',
      'Il tuo codice di conferma',
      P('Per confermare l’operazione, inserisci questo codice in Paroloop:'),
      code_box('{{ .Token }}'),
      small('Se non l’hai chiesto tu, ignora questa email.'),
      'EN · Enter this code in Paroloop to confirm.<br>RU · Введите этот код в Paroloop для подтверждения.')),
}

out = pathlib.Path(__file__).resolve().parents[2] / 'supabase' / 'templates'
out.mkdir(parents=True, exist_ok=True)
idx = ['# Template email Supabase (Authentication › Emails › Templates)\n', '| Template | Oggetto | File |', '|---|---|---|']
names = {'magic_link': 'Magic link', 'confirmation': 'Confirm signup', 'invite': 'Invite user', 'email_change': 'Change email address', 'recovery': 'Reset password', 'reauthentication': 'Reauthentication'}
demo = []
for k, (subj, body) in T.items():
    (out / f'{k}.html').write_text(body)
    idx.append(f'| {names[k]} | {subj} | {k}.html |')
    sample = (body.replace('{{ .TokenHash }}', 'pkce_3f9a…esempio')
                  .replace('{{ .Token }}', '482913').replace('{{ .Email }}', 'vecchia@esempio.it').replace('{{ .NewEmail }}', 'nuova@esempio.it'))
    demo.append((names[k], subj, sample))
(out / 'LEGGIMI.md').write_text('\n'.join(idx) + '\n\nGenerati da tools/email/templates.py (non modificare a mano). Immagini: sito/public/img/email, da tools/email/immagini.mjs.\n')
# anteprima: tutte le email una sotto l'altra, in iframe
frames = ''.join(f'<h2>{html.escape(n)} — <span>Oggetto: {html.escape(s)}</span></h2><iframe srcdoc="{html.escape(b, quote=True)}"></iframe>' for n, s, b in demo)
(out / 'anteprima.html').write_text(f'''<!DOCTYPE html><meta charset="utf-8"><title>Anteprima email Paroloop</title>
<style>body{{font-family:system-ui;background:#eee;margin:0;padding:20px}}h2{{font-size:16px;margin:28px 0 8px}}h2 span{{font-weight:400}}iframe{{width:100%;max-width:640px;height:900px;border:1px solid #ccc;background:#fff;display:block}}</style>{frames}''')
print('ok', out)
