import { createApp } from 'vue';
import { createPinia } from 'pinia'; // Import Pinia for state management
import App from './App.vue';
import router from './router/index';
// PrimeVue configuration
import PrimeVue from 'primevue/config';
import Aura from '@primevue/themes/aura';
import 'primeicons/primeicons.css'; // icons
import './styles/global.css';
import Ripple from 'primevue/ripple';
import StyleClass from 'primevue/styleclass';
import Button from 'primevue/button';
import Avatar from 'primevue/avatar';
import AutoComplete from 'primevue/autocomplete';
import Toast from 'primevue/toast';
import ToastService from 'primevue/toastservice';
const app = createApp(App);
const pinia = createPinia();
app.use(PrimeVue, {
    theme: {
        preset: Aura,
        options: {
            darkModeSelector: false
        }
    }
});
app.directive('ripple', Ripple);
app.directive('styleclass', StyleClass);
app.component('Button', Button);
app.component('Avatar', Avatar);
app.component('AutoComplete', AutoComplete);
app.component('Toast', Toast);
app.use(ToastService);
app.use(pinia);
app.use(router);
app.mount('#app');
