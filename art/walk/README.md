# The walk to the doors

The scroll scene on the home page is one unbroken camera move made from two shots of the game's own trailer: through the
courtyard, and up the stairs to the red doors. Nothing in it is generated from a prompt.

1. `sharpen.py` restores the trailer frames with Real-ESRGAN (also used for the trailer on this site).
2. `path.py` follows the doors through both shots, `pose.py` works out where the camera stood in each.
3. `set3d.py` projects both real frames onto a simple 3D set, so the camera can travel between the shots.
4. `walk.py` renders the 430 frames, `scripts/encode-walk.py` makes the videos in `public/walk`.
