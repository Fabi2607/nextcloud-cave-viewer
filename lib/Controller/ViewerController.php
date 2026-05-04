<?php
declare(strict_types=1);

namespace OCA\CaveViewer\Controller;

use OCP\AppFramework\Controller;
use OCP\AppFramework\Http;
use OCP\AppFramework\Http\DataDisplayResponse;
use OCP\IRequest;
use OCP\IURLGenerator;

class ViewerController extends Controller {
    public function __construct(
        string $appName,
        IRequest $request,
        private IURLGenerator $urlGenerator,
    ) {
        parent::__construct($appName, $request);
    }

    /**
     * @NoCSRFRequired
     * @NoAdminRequired
     */
    private function distDir(): string|false {
        // Packaged install: dist/ sits at the app root.
        // Dev workflow: dist/ lives inside the npm dependency.
        foreach ([
            __DIR__ . '/../../dist',
            __DIR__ . '/../../node_modules/cave-viewer/dist',
        ] as $candidate) {
            $resolved = realpath($candidate);
            if ($resolved !== false && file_exists($resolved . '/index.html')) {
                return $resolved;
            }
        }
        return false;
    }

    public function page(): DataDisplayResponse {
        $distDir = $this->distDir();
        if ($distDir === false) {
            return new DataDisplayResponse(
                '<p style="font-family:sans-serif;padding:2rem">Cave Viewer bundle not found. '
                . 'Run <code>npm run build</code> in cave-viewer and copy <code>dist/</code> here.</p>',
                Http::STATUS_NOT_FOUND,
                ['Content-Type' => 'text/html; charset=utf-8']
            );
        }

        $html = file_get_contents($distDir . '/index.html');

        // Rewrite the absolute /assets/ path emitted by Vite to the NC app route.
        // e.g. src="/assets/index-abc.js" → src="/apps/caveviewer/viewer/assets/index-abc.js"
        $assetRouteUrl = $this->urlGenerator->linkToRoute(
            'caveviewer.viewer.asset',
            ['name' => '__placeholder__']
        );
        $assetBase = substr($assetRouteUrl, 0, strrpos($assetRouteUrl, '/'));
        $html = str_replace('src="/assets/', 'src="' . $assetBase . '/', $html);

        return new DataDisplayResponse($html, Http::STATUS_OK, [
            'Content-Type' => 'text/html; charset=utf-8',
        ]);
    }

    /**
     * @NoCSRFRequired
     * @NoAdminRequired
     */
    public function asset(string $name): DataDisplayResponse {
        // Reject anything that looks like a path traversal attempt.
        if (!preg_match('/^[a-zA-Z0-9_.\-]+$/', $name)) {
            return new DataDisplayResponse('', Http::STATUS_NOT_FOUND);
        }

        $base       = $this->distDir();
        $distAssets = $base !== false ? realpath($base . '/assets') : false;
        $assetPath  = $base !== false ? realpath($base . '/assets/' . $name) : false;

        if ($distAssets === false || $assetPath === false
            || !str_starts_with($assetPath, $distAssets . DIRECTORY_SEPARATOR)
        ) {
            return new DataDisplayResponse('', Http::STATUS_NOT_FOUND);
        }

        return new DataDisplayResponse(
            file_get_contents($assetPath),
            Http::STATUS_OK,
            [
                'Content-Type'  => 'application/javascript',
                // Hashed filenames are immutable; cache for one year.
                'Cache-Control' => 'public, max-age=31536000, immutable',
            ]
        );
    }
}
