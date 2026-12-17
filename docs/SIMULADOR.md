# Simulador de sondes

Directori: `APP sonda`. Entrada: `cluster.py`.

\# Simulador de sondes IoT



El simulador permet generar lectures sintètiques de diferents

tipus de dispositius IoT i publicar-les mitjançant el protocol

MQTT.



La seva finalitat és facilitar les proves de funcionament del

sistema sense necessitat de disposar de dispositius físics i

permetre la validació de la incorporació de noves tipologies

de sensors.



\## Tipus de dispositius disponibles



Actualment, el simulador permet crear dos tipus de dispositius.



\### Sondes ecoLog 1000 'C'



Simulen el comportament de les sondes utilitzades per al

monitoratge dels aqüífers.



Les magnituds generades són:



\- Nivell

\- Temperatura

\- Conductivitat

\- Salinity

\- TDS

\- Consum

\- Signal

\- Voltatge



Els dispositius utilitzen identificadors del tipus

`00SONDA001`, `00SONDA002`, etc.



Exemple de tòpic MQTT:



```text

hidro/aquifers/00SONDA001/dades

```



\### Estacions meteorològiques



Simulen una estació meteorològica que genera lectures

de diferents variables ambientals.



Les magnituds generades són:



\- Temperatura

\- Humitat

\- Pressio

\- Vent

\- Precipitacio



Els dispositius utilitzen identificadors del tipus

`00METEO001`, `00METEO002`, etc.



Exemple de tòpic MQTT:



```text

hidro/proves/00METEO001/dades

```



\## Funcionament



El simulador permet crear fins a vuit dispositius durant

una mateixa execució, combinant els dos tipus disponibles.



Cada tipus de dispositiu disposa d'una numeració independent.



Per iniciar el simulador, des del directori `APP sonda`,

s'ha d'executar:



```bash

python cluster.py

```



El programa presenta un menú interactiu:



```text

Simulador de sondes IoT

Es poden crear fins a 8 sondes en aquesta execució.



Sondes creades: 0/8

1\. Crear sondes ecoLog 1000 'C'

2\. Crear estacions meteorològiques

x. Sortir i aturar totes les sondes

```



Una vegada seleccionat el tipus de dispositiu, s'ha

d'indicar el nombre de sondes que es volen crear.



Les sondes iniciades continuen generant i publicant

lectures fins que es finalitza l'execució del simulador

mitjançant l'opció `x`.



\## Format de les dades



Els dos tipus de dispositius comparteixen el mateix

format de lectura.



Cada lectura està formada per quatre camps separats

per punt i coma:



```text

Identificador;Magnitud;Data i hora;Valor

```



Exemple de lectures d'una estació meteorològica:



```text

00METEO001;Temperatura;17/12/2026 14:11:21;15.46

00METEO001;Humitat;17/12/2026 14:11:21;50.27

00METEO001;Pressio;17/12/2026 14:11:21;994.51

00METEO001;Vent;17/12/2026 14:11:21;20.24

00METEO001;Precipitacio;17/12/2026 14:11:21;4.67

```



Les lectures s'agrupen en missatges que es publiquen

al broker MQTT.



\## Configuració del subscriptor



El filtre de subscripció MQTT s'ha de configurar en

funció dels dispositius que es vulguin monitorar.



Per rebre les dades de les sondes ecoLog:



```dotenv

BROKER\_TOPIC="hidro/aquifers/#"

```



Per rebre les dades de les estacions meteorològiques

de proves:



```dotenv

BROKER\_TOPIC="hidro/proves/#"

```



Després de modificar aquesta configuració, s'ha de

reiniciar el subscriptor.



Els dispositius han d'estar registrats prèviament a

la plataforma amb el tòpic MQTT corresponent i l'usuari

de l'API ha de disposar dels permisos necessaris sobre

el projecte associat.



\## Prova d'incorporació d'una nova tipologia de dispositiu



Per reproduir la prova d'extensibilitat RNF-02 descrita

a la memòria del TFG, s'han de seguir les passes següents:



1\. Registrar el dispositiu `00METEO001` a la plataforma.

2\. Assignar-li el tòpic `hidro/proves/00METEO001/dades`.

3\. Configurar el subscriptor amb el filtre `hidro/proves/#`.

4\. Iniciar l'API i el subscriptor MQTT.

5\. Executar el simulador.

6\. Seleccionar l'opció 2 i crear una estació meteorològica.

7\. Comprovar la recepció dels missatges al subscriptor.

8\. Verificar la persistència de les dades mitjançant l'API.

9\. Consultar el dispositiu des de l'aplicació web.

10\. Comprovar que el selector de magnituds permet consultar

&#x20;   les variables meteorològiques rebudes.



Aquesta prova permet verificar que el sistema pot gestionar

una nova tipologia de dispositiu que respecti el format

de dades establert.



\## Consideracions



Les dades generades pel simulador són sintètiques i

s'utilitzen exclusivament amb finalitats de prova.



No representen mesures ambientals reals.

