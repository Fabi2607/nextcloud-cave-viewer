<?php
/** @var array $_ */
?><!doctype html>
<html lang="en">
	<head>
		<meta charset="utf-8">
		<meta name="viewport" content="width=device-width, initial-scale=1">
		<title>Cave Viewer</title>
		<style><?php print_unescaped($_['style']); ?></style>
		<script type="module" nonce="<?php p($_['cspNonce']); ?>" src="<?php p($_['script']); ?>"></script>
	</head>
	<body>
<?php print_unescaped($_['body']); ?>

	</body>
</html>
