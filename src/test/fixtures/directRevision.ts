// SHA-256 of normalized comparison, delivery and controls respectively.
// v1 archived the producer's ID on an unbound child. v2 checks inside
// that child's turn and also exercises simultaneous work exhaustion.
export const revision = {
    collected: [
        'b473818a9954809a02927d11cb39c0f81efd9e05b3325a9dee39aa63229346f8',
        '0efc70a16e7f0752cd5afd2ffe0c8f11d45e193703fca9be5e278e5e09096cd3',
        '09c2e6145ebd60b4a80ffec5c3a792a4fad29bdaf59d4938d903eaa392645f09'
    ],
    corrected: [
        '3d6ab0c0b5b2bd31b6ed6b4b999d53865c8d5c953a250b7b6f2e907a90630a3e',
        '349a4ae033541c686ac05f4d59032ea38717461e5f6e83540f3933d44df479cc',
        '962a927625b334c2ead85eab4187bc3fac2a81d5eb2c73093e15f060eabb901b'
    ]
};
