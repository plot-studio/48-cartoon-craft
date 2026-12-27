# Мастерство рисованного ролика
Навык, раскадровки и рабочий код для мультфильмов «плоский герой в объёмном мире».

**Начни с** `.agents/skills/cartoon-craft/SKILL.md`.

- `docs/design/raskadrovki/` — 16 листов, `priyomy.mp4` — двенадцать приёмов в движении, `primer-probka.mp4` — сцена, снятая по навыку
- `docs/research/nablyudeniya.md` — замеры роликов образца со ссылками на секунды
- `src/dvizhok/` — сцена, люди, приёмы, съёмка, проверка. Параметры: `.agents/skills/cartoon-craft/references/dvizhok.md`
- `src/shablon/` — образец своей сцены, `src/primer/` — сцена из шести планов
- `src/mesta/ulitsa.js` — площадь в четыре слоя, свет дня, вечера, осени и ночи
- `src/uroki/` — код приёмов и листов
- `src/oblozhka/` — обложка целиком кодом: `node src/dvizhok/snimok.mjs src/oblozhka/sobaka-1000.html oblozhka.jpg "oblozhka()"`

Код и картинки свои, лицензия MIT. Чужих кадров здесь нет.
