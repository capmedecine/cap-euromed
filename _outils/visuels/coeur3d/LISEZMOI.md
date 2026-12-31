# Cœur 3D animé (vidéo `video-coeur.html`)

Modèle adapté de **BodyParts3D, © The Database Center for Life Science, CC BY 4.0** : cette mention est obligatoire (à l'écran et en légende).
Les données, les images et les MP4 ne sont pas commités (refaisables). Travailler dans un dossier temporaire où l'on copie ces scripts.

1. `pip install bpy numpy trimesh scipy scikit-image rtree shapely pillow`
2. Depuis https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html : `partof_element_parts.txt`, et `partof_BP3D_4.0_obj_99.zip`
   décompressé à plat dans `obj/`.
3. `python sdf.py` (cavités en volumes), puis `python mesh.py` (muscle, coupe, cage thoracique).
4. Images : `python rendu.py $PWD/hd/z 1080 1920 6 72 0:72 .80 zoom` (plongée) et
   `python rendu.py $PWD/hd/b 908 1135 7 96 0:96 .80` (battement en boucle, déjà à sa taille d'affichage). Environ 45 min sur 4 cœurs,
   sans carte graphique. Les images impaires de 1 à 17 et de 49 à 65 du battement peuvent être sautées : `finit.py` les reconstitue.
5. `python finit.py hd hdn z 0 72` et `python finit.py hd hdn b 0 96` : bords adoucis, grain des zones transparentes, WebP dans `hdn/`.
6. `python son.py` : mixe `lea.mp3` et `voix.mp3` (voix ElevenLabs) avec les battements, dans `son.wav`.
7. Personnage : `python personnage.py debut a.png lea.mp3 pers/d` et `python personnage.py fin fin.png - pers/f`, copiés dans `hdn/`
   sous les noms `p0000…` et `m0000…`. Image fixe animée par déformation (repères du visage en dur : à relever de nouveau si l'image change).
8. `node rendu-video.js --page "video-coeur.html?images=/chemin/hdn" --voix son.wav --vitesse 1.18 --parties 3 --sortie coeur.mp4`

Reconstruit par nous, absent de la base : muscle des ventricules (10 mm à gauche, 4 mm à droite), valves d'entrée et valve pulmonaire
animées, cordages. Position des anneaux, cavités, piliers, coronaires et côtes : données d'origine.
Le minutage `P` de `son.py` et celui de `video-coeur.html` doivent rester identiques.
Images du personnage (référence, pose de départ, blouse) : compte Magnific d'Antoine, projet Personal. Voix : historique ElevenLabs.
