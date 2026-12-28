// kaiHEN 20261201 SD manifest shared by the payload chain and the host launcher.
// Kept free of runtime imports so tools/kaihen.mjs can read it without a console.

export const SD_MANIFEST = {
    // kaiHEN 20261201 (see ../kaiHEN-20261201). bootstrap/ro/hen/game are
    // what the launch and bootstrap read; attach is the HEN's own module
    // and is required so a HEN missing it is never booted silently.
    // Everything below those is optional: needed for R-held launch and the
    // bundled homebrew, not for the HEN itself.
    "bootstrap": {path: "/kaihen/bin/bootstrap.bin", size: 27960},
    "ro": {path: "/kaihen/bin/ro/main", size: 44005},
    "hen": {path: "/kaihen/bin/hen/main", size: 224304},
    "game": {path: "/kaihen/bin/game/main", size: 71915},
    // The HEN's process-attach module (new in 20261201). The HEN itself
    // loads it; our chain only has to have it on the card. Required: a
    // HEN without it cannot attach, and silently running one would look
    // like a chain bug.
    "attach": {path: "/kaihen/bin/attach/subsdk", size: 1203},
    // /kaihen/lib holds the shared libraries that nx-hbloader loads for
    // dynamically linked programs (hbmenu, OunceShell) when they do not
    // bring their own. /kaihen/system.json lists them with their versions
    // and hashes. Neither is required to boot the HEN.
    "system": {path: "/kaihen/system.json", size: 1365, optional: true},
    "lib-ounce": {path: "/kaihen/lib/libounce.so.1", size: 2355200,
        optional: true},
    "lib-stdcpp": {path: "/kaihen/lib/libstdc++.so.6", size: 2756608,
        optional: true},
    "lib-ouncevk": {path: "/kaihen/lib/libouncevk.so.1", size: 9277440,
        optional: true},
    "lib-ouncevk-gl": {path: "/kaihen/lib/libouncevk-gl.so.1", size: 12644352,
        optional: true},
    "lib-vulkan": {path: "/kaihen/lib/libvulkan.so.1", size: 12288,
        optional: true},
    "lib-egl": {path: "/kaihen/lib/libEGL.so.1", size: 12288, optional: true},
    "lib-glesv2": {path: "/kaihen/lib/libGLESv2.so.2", size: 12288,
        optional: true},
    "lib-gl": {path: "/kaihen/lib/libGL.so.1", size: 12288, optional: true},
    // hbmenu is what holding R opens; programs/ is OunceShell.
    "hbmenu": {path: "/hbmenu.nro", size: 11852414, optional: true},
    "programs": {path: "/switch/ounceshell/ounceshell.nro", size: 22352203,
        optional: true}
};
