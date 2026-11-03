import { component } from "riot";
import App from "./app.riot";
import "./style.css";
const root = document.querySelector("#app");
try {
  root.replaceChildren();
  component(App)(root);
} catch {
  root.textContent =
    "Não foi possível preparar o jogo. Recarregue para tentar novamente.";
}
