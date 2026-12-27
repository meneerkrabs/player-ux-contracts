import player.ux.*

fun main() {
    val binding = Binding(Device.REMOTE, Context.PLAYBACK, "left", Action.SEEK_BACK)
    check(binding.action.wire == "seek_back" && VERSION == 1)
    val track = Track("cc", TrackKind.CAPTION, "English", "en", true,
        Source.EMBEDDED, false, Change.INSTANT, null)
    check(track.selected && track.restart_reason == null)
}
