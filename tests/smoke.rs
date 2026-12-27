#[path = "../generated/player.rs"]
#[allow(dead_code)]
mod player;
use player::*;

#[test]
fn remote() {
    let binding = Binding {
        device: Device::Remote,
        context: Context::Playback,
        key: "left".into(),
        action: Action::SeekBack,
    };
    assert_eq!(binding.action.wire(), "seek_back");
    assert_eq!(VERSION, 1);
}
