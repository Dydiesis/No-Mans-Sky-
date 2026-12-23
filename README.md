# PossShipyard

Officina 2D offline per progettare Corvette di No Man’s Sky su Android 8 o successivo. Interfaccia italiana, cinque viste ortogonali, anteprima di posa, agganci suggeriti, copia speculare, progetti locali e file JSON. Progetto indipendente dalla casa produttrice del gioco.

## Primo avvio

Tocca il nome della nave e scegli Nuova per partire da un foglio vuoto o dalla Vipera III. Seleziona un pezzo, tocca la griglia e premi Posa. Con Agganci attivo, Prossimo scorre le posizioni compatibili per l’orientamento attuale. Regola consente anche il posizionamento libero sui tre assi. Tocca il pulsante ? per i dettagli e i crediti. Puoi usare la distinta Pezzi come guida per la ricostruzione manuale nel gioco.

## Copertura

Il catalogo riunisce 838 codici compresi orientamenti e varianti. I dati dei punti di aggancio sono presenti per 740 codici. Le altre pose avvengono su griglia. Quattro elementi (HAB_E, HAB_F, HAB1_E, HAB1_F) usano il profilo di un altro pezzo di pari categoria, indicato da ≈. Il catalogo comprende anche varianti tecniche che potrebbero non essere selezionabili nel gioco. L'app non certifica collisioni, limiti di rotazione o validità in officina. Nessuna lettura o scrittura dei salvataggi del gioco. Gli arredi interni sono esclusi.

## Compilazione locale

Su Linux x86_64 occorrono Python 3.12 con i pacchetti di requirements.txt, g++, curl, unzip, JDK 17 e SDK Android con piattaforma 35 e Build Tools 35.0.0. Imposta ANDROID_HOME e lancia:

    bash prepare.sh
    bash build.sh

prepare.sh genera in locale le proiezioni PNG partendo dalle revisioni elencate nello script. Usa Blender 5.1.2 da blender.org oppure la variabile BLENDER con percorso dell'eseguibile. A compilazione ultimata l'app funziona offline. Per gli aggiornamenti configura KEYSTORE con un percorso assoluto a un archivio a chiave singola e KEYPASS con la password. In loro assenza la firma è temporanea e non sostituisce le installazioni precedenti. Conserva la stessa chiave in privato per tutte le versioni distribuite. L'APK è in out/. Per la prova touch dell'interfaccia già generata, con Node, playwright e @sparticuz/chromium, usa node qa.cjs.

## Fonti

- [NMS Base Builder](https://github.com/djmonkeyuk/nms-base-builder) di Charlie Banks, MIT. Geometrie semplificate e dati di innesto.
- [Charon Forge](https://github.com/xX-Charon-Xx/charon_forge), GPLv3. Proiezioni di LAN_B e serie STR_AB.
- [NMSE](https://github.com/vectorcmdr/NMSE), AGPLv3. Nomi italiani e codici dei moduli.
- [KEEL Shipyard](https://github.com/mrcook1e-ai/keel-shipyard), dati integrativi di aggancio provenienti dalle tabelle di gioco.

Il codice di PossShipyard è distribuito con licenza AGPL-3.0. Restano ai rispettivi titolari i diritti sui materiali dei terzi e sul gioco. Download delle risorse durante la preparazione, con crediti e licenze inclusi nell'app. Nessuna affiliazione con Hello Games.
