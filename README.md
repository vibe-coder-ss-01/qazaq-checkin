# Кіру тексеру · Qazaq House

Есік алдындағы волонтерлерге арналған QR билет сканері.

- `index.html`: сайттың өзі. Камера үнемі ашық тұрады, QR-ды өзі оқиды, нәтижесін жасыл, сары немесе қызыл түспен көрсетеді.
- `config.js`: Google Apps Script Web app сілтемесі осы жерге қойылады.
- `Code.gs`: ортақ база. Google Sheets → Extensions → Apps Script ішіне қойылады.
- `jsQR.js`: QR оқитын кітапхана (jsQR 1.4.0, Apache-2.0).

## Баптау
1. Google Sheets → Extensions → Apps Script ашып, `Code.gs` кодын қойыңыз. `KEY` мәніне өз кодыңызды жазыңыз.
2. Deploy → New deployment → Web app таңдаңыз. Execute as: Me, Who has access: Anyone.
3. Шыққан `…/exec` сілтемесін `config.js` файлындағы `CHECKIN_API` жолына жазыңыз.
4. Settings → Pages бөлімінде: Deploy from branch, `main`, `/ (root)`.

Қонақтардың аты-жөні бұл репозиторийде сақталмайды, олар тек Google кестесінде тұрады.
