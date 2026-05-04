APP_ID  = caveviewer
BUILD   = build/artifacts
PACKAGE = $(BUILD)/$(APP_ID).tar.gz

.PHONY: package deps build-js clean

deps: node_modules/cave-viewer/dist/index.html

node_modules/cave-viewer/dist/index.html:
	npm install

build-js: deps src/viewer.js
	npm run build

package: build-js
	rm -rf $(BUILD)/$(APP_ID)
	mkdir -p $(BUILD)/$(APP_ID)
	cp -r appinfo lib js $(BUILD)/$(APP_ID)/
	cp -r node_modules/cave-viewer/dist $(BUILD)/$(APP_ID)/dist
	tar -czf $(PACKAGE) -C $(BUILD) $(APP_ID)
	rm -rf $(BUILD)/$(APP_ID)
	@echo "Ready: $(PACKAGE)"

clean:
	rm -rf $(BUILD) node_modules js/viewer.js
