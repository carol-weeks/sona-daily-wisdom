# SPDX-License-Identifier: AGPL-3.0-or-later
# Sona Daily Wisdom. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps }:

stdenv.mkDerivation {
  pname = "sona-daily-wisdom";
  version = "1.5.0";
  src = lib.cleanSource ./.;
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  installPhase = ''
    runHook preInstall
    d=$out/share/sona-daily-wisdom
    mkdir -p $d/www $d/linux $out/bin
    cp www/wisdom.js www/sounds.js $d/www/
    cp linux/main.js linux/makesounds.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/sona-daily-wisdom <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-daily-wisdom
    install -Dm644 data/org.sona.DailyWisdom.desktop $out/share/applications/org.sona.DailyWisdom.desktop
    install -Dm644 data/org.sona.DailyWisdom.svg $out/share/icons/hicolor/scalable/apps/org.sona.DailyWisdom.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps gjs ]})
  '';
  meta = {
    description = "Sona Daily Wisdom: a quote, Bible verse, word and joke every day, for blind and sighted people";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-daily-wisdom";
    platforms = lib.platforms.linux;
  };
}
