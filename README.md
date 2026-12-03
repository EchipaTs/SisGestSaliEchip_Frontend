Instalează ce lipsește: .NET SDK (versiunea folosită în proiect), Node.js LTS, SQL Server (Express) și Angular CLI (npm install -g @angular/cli).
Backend: în folderul proiectului rulează dotnet restore, apoi dotnet ef database update. Asta creează baza de date pe baza migrațiilor.
Connection string: modifică DefaultConnection din appsettings.json ca să indice serverul local, de exemplu Server=localhost\SQLEXPRESS;Database=...;Trusted_Connection=True;TrustServerCertificate=True;.
Certificatul HTTPS: rulează o dată dotnet dev-certs https --trust.
Frontend: în folderul Frontend rulează npm install, apoi ng serve.
Portul: dacă backend-ul pornește pe alt port decât cel din environment.ts, actualizează apiUrl. Frontend-ul trebuie să ruleze pe localhost:4200, altfel CORS din Program.cs blochează cererile.

Rularea frontend-ului local:

git clone https://github.com/EchipaTs/SisGestSaliEchip_Frontend.git
cd SisGestSaliEchip_Frontend
npm install
npx ng serve

Dacă repository-ul este deja clonat, actualizează-l cu git checkout master și git pull, apoi rulează npm install.

Apoi deschide http://localhost:4200 în browser. Backend-ul trebuie să fie pornit pe https://localhost:7131 (adresa din src/environments/environment.ts), iar autentificarea se face cu un utilizator existent în baza de date.

Construirea aplicației: npx ng build (rezultatul este în folderul dist).

Verificări înainte de pull request:

npm run lint
npm run format:check
npm test
npm run build


Rezumat test E2E (Cypress): https://claude.ai/artifact/3eGzFrh95aywUtEKm57HKx
Raport pentest (ZAP): https://claude.ai/artifact/9o6oLffZohN62NZUfvS2zX
