window.SC_CONFIG = {
  siteName: "Stranger Talk BD",
  // Change this once. It separates your site's users from everyone else on the public broker.
  namespace: "strangertalk-bd-7f3a91/v1",
  // Free public MQTT-over-WebSocket brokers. The first one that connects is used.
  brokers: [
    "wss://broker.emqx.io:8084/mqtt",
    "wss://broker.hivemq.com:8884/mqtt",
    "wss://test.mosquitto.org:8081"
  ],
  // Optional: a Formspree / Google Apps Script URL that receives reports. Leave "" to only block locally.
  reportEndpoint: "",
  contactEmail: "mdreanislam01@gmail.com",
  // After this many seconds without a matching interest, match anyone.
  interestWaitSec: 6
};
