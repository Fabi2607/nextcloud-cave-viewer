(function () {
    'use strict';

    function init() {
        if (!window.OCA?.Viewer?.registerHandler || !window.Vue) {
            console.warn('[CaveViewer] OCA.Viewer or Vue not available');
            return;
        }

        const { defineComponent, h, onMounted, ref } = window.Vue;

        const CaveViewerComponent = defineComponent({
            name: 'CaveViewerComponent',
            props: {
                // URL provided by NC viewer from which to fetch the survey file.
                source:   { type: String, required: true },
                // Display name of the file (used in load-file message).
                basename: { type: String, default: 'survey' },
                mime:     { type: String },
            },
            setup(props) {
                const iframeRef = ref(null);

                onMounted(async () => {
                    const iframe = iframeRef.value;
                    if (!iframe) return;

                    try {
                        // Kick off file fetch and iframe load in parallel.
                        const fetchPromise = fetch(props.source, { credentials: 'same-origin' })
                            .then(r => {
                                if (!r.ok) throw new Error(`HTTP ${r.status} fetching survey`);
                                return r.arrayBuffer();
                            });

                        const loadPromise = new Promise(resolve => {
                            iframe.addEventListener('load', resolve, { once: true });
                        });

                        // Setting src starts the iframe load.
                        iframe.src = OC.generateUrl('/apps/caveviewer/viewer');

                        const [buffer] = await Promise.all([fetchPromise, loadPromise]);

                        iframe.contentWindow.postMessage(
                            { type: 'load-file', name: props.basename, data: buffer },
                            window.location.origin,
                            [buffer]
                        );
                    } catch (err) {
                        console.error('[CaveViewer] Failed to load file:', err);
                    }
                });

                return () => h('iframe', {
                    ref: iframeRef,
                    style: 'position:absolute;inset:0;width:100%;height:100%;border:none;background:#000;',
                });
            },
        });

        OCA.Viewer.registerHandler({
            id: 'caveviewer',
            mimes: ['application/x-survex-3d', 'application/x-therion-lox'],
            component: CaveViewerComponent,
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
