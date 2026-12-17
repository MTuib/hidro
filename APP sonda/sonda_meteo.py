import random
from datetime import datetime

from sonda import Sonda


class SondaMeteo(Sonda):
    """Estació meteorològica simulada del projecte de proves."""

    TOPIC_ROOT = "hidro/proves/"

    def newRegistre(self):
        files = []
        for i in range(4):
            if i > 0 and self.stop_event.wait(10):
                # Si s'atura el simulador, descartam el bloc incomplet.
                return ""

            data = datetime.now().strftime("%d/%m/%Y %H:%M:%S")
            lectures = (
                ("Temperatura", random.uniform(10, 30)),  # °C
                ("Humitat", random.uniform(40, 95)),      # %
                ("Pressio", random.uniform(990, 1030)),   # hPa
                ("Vent", random.uniform(0, 60)),          # km/h
                ("Precipitacio", random.uniform(0, 5)),   # mm
            )
            for canal, valor in lectures:
                files.append(f"{self.id};{canal};{data};{valor:.2f}\n")

        return "".join(files)

    def sendData(self):
        # Recollim les quatre mostres abans d'obrir la connexió MQTT.
        missatge = self.newRegistre()
        if not missatge or self.stop_event.is_set():
            return

        topic = self.TOPIC_ROOT + self.id + "/dades"
        try:
            self.client.connect(self.BROKER, self.PORT, 60)
            self.client.loop_start()
            try:
                enviament = self.client.publish(topic, missatge, qos=1)
                enviament.wait_for_publish(timeout=10)
                if enviament.is_published():
                    print(f"Broker MQTT: recepció confirmada a {topic} (20 lectures)")
                else:
                    print(f"Sense confirmació MQTT per a {topic}")
            finally:
                self.client.disconnect()
                self.client.loop_stop()
        except Exception as e:
            print(f"Error enviant dades des de {self.id}: {e}")
