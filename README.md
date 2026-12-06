# Quiz

Aplicație web statică în limba română. Deschide `index.html` local sau publică proiectul cu GitHub Pages.

## Publicare pe GitHub Pages

1. Creează un repository GitHub și încarcă fișierele proiectului.
2. Nu încărca `Rezultate.xlsx`: conține nume și rezultate personale. Fișierul este ignorat de Git.
3. În GitHub, deschide **Settings → Pages** și setează sursa la **GitHub Actions**.
4. Workflow-ul din `.github/workflows/pages.yml` va publica aplicația după ce fișierele ajung în branch-ul `main`.
5. Deschide URL-ul afișat în **Settings → Pages**.

## Salvarea rezultatelor

La apăsarea butonului de pornire, alege folderul local unde dorești `Rezultate.xlsx`. Browserul trebuie să permită accesul la foldere (de exemplu, Microsoft Edge sau Chrome). La finalizarea quizului, rezultatele se salvează automat în acel folder.

GitHub Pages găzduiește fișiere statice și nu poate scrie rezultatele utilizatorilor în repository. Fișierul Excel rămâne pe calculatorul unde se completează quizul și nu este publicat pe GitHub.
