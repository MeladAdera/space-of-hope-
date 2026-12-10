/**
 * All Arabic text, one file per page.
 * The keys in the code stay the same: t("Home.hero.title") reads Home in home.json.
 *
 * shared.json      page titles (Metadata), header and footer (Common), leaf kinds, «أنا كمان»
 * plant-form.json  the plant-a-leaf form (Home and City pages)
 * share-leaf.json  sharing one leaf: its link and its Story image
 * home.json        Home page
 * city.json        a city tree page
 * about.json       About
 * services.json    Free services
 * service-forms.json  the two forms on Free services (offer help, ask for help)
 * admin.json       Admin
 * not-found.json   the page for a wrong link
 */
import about from "./about.json";
import admin from "./admin.json";
import city from "./city.json";
import home from "./home.json";
import notFound from "./not-found.json";
import plantForm from "./plant-form.json";
import serviceForms from "./service-forms.json";
import services from "./services.json";
import shareLeaf from "./share-leaf.json";
import shared from "./shared.json";

const messages = { ...shared, ...plantForm, ...shareLeaf, ...home, ...city, ...about, ...services, ...serviceForms, ...admin, ...notFound };

export default messages;
