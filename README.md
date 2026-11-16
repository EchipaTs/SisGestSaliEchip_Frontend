Instalează ce lipsește: .NET SDK (versiunea folosită în proiect), Node.js LTS, SQL Server (Express) și Angular CLI (npm install -g @angular/cli).
Backend: în folderul proiectului rulează dotnet restore, apoi dotnet ef database update. Asta creează baza de date pe baza migrațiilor.
Connection string: modifică DefaultConnection din appsettings.json ca să indice serverul local, de exemplu Server=localhost\SQLEXPRESS;Database=...;Trusted_Connection=True;TrustServerCertificate=True;.
Certificatul HTTPS: rulează o dată dotnet dev-certs https --trust.
Frontend: în folderul Frontend rulează npm install, apoi ng serve.
Portul: dacă backend-ul pornește pe alt port decât cel din environment.ts, actualizează apiUrl. Frontend-ul trebuie să ruleze pe localhost:4200, altfel CORS din Program.cs blochează cererile.

Utilizare test backend:

git fetch
git checkout front_DR
git pull
npm install
npx ng serve

Dacă nu este clonat:

git clone https://github.com/EchipaTs/SisGestSaliEchip_Frontend.git
cd SisGestSaliEchip_Frontend
git checkout front_DR
npm install
npx ng serve

Apoi deschideti http://localhost:4200 în browser și intră cu unul dintre conturile demo, cu orice parolă:

secretariat@usv.ro: vede Săli și Utilizatori, cu adăugare, editare și ștergere
profesor@usv.ro: vede doar Săli
sef.grupa@student.usv.ro: Șef de grupă
