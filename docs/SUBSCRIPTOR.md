# Subscriptor MQTT

Directori: `APP subscriptor`. Entrada: `monitor.py`.

Rep els missatges del topic configurat, resol el dispositiu a l'API pel nom del topic i intenta desar cada lectura nova. En cas de fallada, conserva el fitxer pendent.

Variables: `BROKER\_URL`, `BROKER\_PORT`, `BROKER\_TOPIC`, `MQTT\_USERNAME`, `MQTT\_PASSWORD`, `API\_ROOT`, `API\_USERNAME` i `API\_PASSWORD`. Les credencials MQTT i de l'API són diferents.

Dependències principals: paho-mqtt, Requests i python-dotenv.



## Activació dels avisos

|Variable|Valor que s'ha de configurar|
|-|-|
|`TELEGRAM\_BOT\_TOKEN`|Token del bot.|
|`TELEGRAM\_CHAT\_ID`|Identificador del xat o canal on el bot té permís per publicar.|
|`ALERTA\_SONDES`|Nom de la sonda, per defecte `00SONDA401`. Admet diversos noms separats per comes.|
|`ALERTA\_HORES`|Interval en hores per a les sondes de la llista. Valor inicial de 24.|

El servei envia els avisos al xat de Telegram configurat. Cada dia a les 07.00, hora local del procés, compta els fitxers de còpia `.txt` de la carpeta `pendents`. Si en troba, envia un avís amb el nombre de fitxers abans de consultar l'API. Aquesta comprovació requereix que el servei estigui en execució.

Per comprovar l'activitat, el servei consulta les ingestes recents de cada dispositiu. `ALERTA_TOPICS` té prioritat sobre `ALERTA_SONDES`. Una consulta correcta amb resultat buit genera un avís d'inactivitat. Un error de connexió o de temps d'espera amb l'API genera un avís d'indisponibilitat.
