import { CameraControlsImpl } from '@react-three/drei';
import type { Vector3 } from 'three';

export class TrackingCameraControls extends CameraControlsImpl {
  // Translate both targets so a moving world does not interrupt the user's camera damping.
  followMovement(movement: Vector3) {
    this._target.add(movement);
    this._targetEnd.add(movement);
    this._needsUpdate = true;
  }
}
