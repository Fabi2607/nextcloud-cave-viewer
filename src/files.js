import { DefaultType, Permission, registerFileAction } from '@nextcloud/files'
import { openSurvey } from './overlay.js'

// Runs in Nextcloud's Files, also behind a public link: opens survey files in the viewer. They are known by their
// ending, so Nextcloud needs no new file types, which an app could only add by changing Nextcloud's own files.
const SURVEY = /\.(3d|lox)$/i
const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" d="M2 21 9.5 5l3.2 5L15 7l7 14h-5.5a4.5 4.5 0 0 0-9 0z"/></svg>'

// Behind a link to one file, Nextcloud has the link's code as its basename, and the name only for showing.
const nameOf = (node) => (SURVEY.test(node.basename) ? node.basename : node.displayname)

registerFileAction({
  id: 'caveviewer-open',
  displayName: () => 'Open in Cave Viewer',
  iconSvgInline: () => ICON,
  enabled: ({ nodes }) => nodes.length === 1 && SURVEY.test(nameOf(nodes[0])) && !!(nodes[0].permissions & Permission.READ),
  exec: async ({ nodes }) => { openSurvey({ name: nameOf(nodes[0]), url: nodes[0].encodedSource }); return null },
  default: DefaultType.DEFAULT,
  order: -100,
})
