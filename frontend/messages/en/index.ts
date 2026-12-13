/** All English text: the same files and keys as ../ar (see that folder's index.ts). */
import about from "../ar/about.json";
import admin from "../ar/admin.json";
import city from "../ar/city.json";
import home from "../ar/home.json";
import notFound from "../ar/not-found.json";
import plantForm from "../ar/plant-form.json";
import serviceForms from "../ar/service-forms.json";
import services from "../ar/services.json";
import shareLeaf from "../ar/share-leaf.json";
import shared from "../ar/shared.json";
import type arabic from "../ar";

// A key that is missing in English does not compile.
const messages = { ...shared, ...plantForm, ...shareLeaf, ...home, ...city, ...about, ...services, ...serviceForms, ...admin, ...notFound } satisfies typeof arabic;

export default messages;
