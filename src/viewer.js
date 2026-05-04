import { generateUrl } from '@nextcloud/router'
import { defineComponent, h, onMounted, ref } from 'vue'

const CaveViewerComponent = defineComponent({
    props: {
        source:   { type: String, required: true },
        basename: { type: String, default: 'survey' },
        filename: { type: String },
        mime:     { type: String },
        active:   { type: Boolean, default: true },
        loaded:   { type: Boolean, default: false },
    },
    emits: ['update:loaded'],
    setup(props, { emit }) {
        const iframeRef = ref(null)

        onMounted(async () => {
            const iframe = iframeRef.value
            if (!iframe) return

            try {
                // Kick off file fetch and iframe load in parallel.
                const fetchPromise = fetch(props.source, { credentials: 'same-origin' })
                    .then(r => {
                        if (!r.ok) throw new Error(`HTTP ${r.status} fetching survey`)
                        return r.arrayBuffer()
                    })

                const loadPromise = new Promise(resolve => {
                    iframe.addEventListener('load', resolve, { once: true })
                })

                iframe.src = generateUrl('/apps/caveviewer/viewer')

                const [buffer] = await Promise.all([fetchPromise, loadPromise])

                iframe.contentWindow.postMessage(
                    { type: 'load-file', name: props.basename || props.filename || 'survey', data: buffer },
                    window.location.origin,
                    [buffer]
                )
            } catch (err) {
                console.error('[CaveViewer] Failed to load file:', err)
            } finally {
                // Always dismiss the viewer's loading spinner.
                emit('update:loaded', true)
            }
        })

        return () => h('iframe', {
            ref: iframeRef,
            style: 'position:absolute;inset:0;width:100%;height:100%;border:none;background:#000;',
        })
    },
})

if (OCA.Viewer) {
    OCA.Viewer.registerHandler({
        id: 'caveviewer',
        mimes: ['application/x-survex-3d', 'application/x-therion-lox'],
        component: CaveViewerComponent,
    })
}
