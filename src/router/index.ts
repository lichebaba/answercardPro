import { createRouter, createWebHashHistory } from 'vue-router'
import DesignerPage from '@/views/DesignerPage.vue'
import PreviewPage from '@/views/PreviewPage.vue'

export default createRouter({
    history: createWebHashHistory(),
    routes: [
        { path: '/', component: DesignerPage },
        { path: '/preview', component: PreviewPage },
    ],
})
