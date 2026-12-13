[![The Lion King title screen in the remastered pilot](images/title.jpg)](https://thegreatlucy.github.io/lion-king-1994-remastered/)

# Lion King 1994 Remastered

**[Play The Pridelands ↗](https://thegreatlucy.github.io/lion-king-1994-remastered/)**　 ·　 Desktop keyboard　 ·　 WebGL 2　 ·　 Single player

Leap across the eastern rocks, catch the lip with your front paws, and climb through the acacia canopy. Look for two gold lion emblems on the way up. Touch each emblem to save your progress for the next life. A blue outline marks activation. Jump to reach the first one.

This unofficial fan project covers the first level through the hyena fight. The bonus round and subsequent levels are outside this pilot.

| Across the canopy | At the summit |
| --- | --- |
| ![Cub on an acacia](images/acacia.jpg) | ![The golden lion checkpoint](images/summit.jpg) |

## Controls

Click the game to enable sound. Press **Enter** to skip the opening or confirm a menu selection.

| Action | Keyboard |
| --- | --- |
| Run | ← → or A D |
| Jump | Space, Z, W or ↑ |
| Catch a ledge | Jump toward its edge, then release to hang |
| Pull up | Tap ↑ or jump again |
| Let go | ↓ or move away |
| Roar | E, S or X |
| Roll | Run while holding ↓ |
| Drop through a shelf | ↓ + Space |
| Pause or restart | Esc |

## The hyena

![The cub jumping toward the resting hyena](images/pounce.jpg)

Stay clear of the opening drop. Run under the leap and wait for the hyena to lower its head and pant. Land on its back, dodge two more leaps, then pounce again.

## Inside the game

Three.js draws the cub and hyena from articulated meshes. The hyena has a moving jaw, ears, spine, tail and four independently posed legs. Wind bends foliage from its roots. The simulation runs at 120 steps per second. Platform coordinates, jump timing and enemy behavior are estimates from gameplay reference.

The site runs directly from the checked-in build. To rebuild with Node.js and serve locally, run

```sh
npm ci
npm test
npm run build
python3 -m http.server 8080
```

Open [localhost on port 8080](http://localhost:8080/). The tests check collision boundaries, a full scripted traversal, two boss hits and both checkpoint respawns.

## Credits

An independent tribute to the 1994 game by Westwood Studios and Virgin Interactive. The Lion King belongs to Disney. This project is unaffiliated with the original creators. The cub call is synthesized. Music and intro voice excerpts come from the DOS gameplay recording. Third-party notices for Three.js and the typefaces are in [licenses](licenses/).
