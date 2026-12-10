import unittest

from minimax_h3.progress import preview_from_comfy_event, progress_from_comfy_event


class ProgressTests(unittest.TestCase):
    def test_turbo_lora_is_reported_as_model_loading(self):
        self.assertEqual(
            progress_from_comfy_event("executing", {"node": "turbo_lora"})["phase"],
            "loading",
        )
        self.assertEqual(
            progress_from_comfy_event("executing", {"node": "spectrum"})["phase"],
            "loading",
        )

    def test_sampling_percent_is_truthful_and_phase_local(self):
        progress = progress_from_comfy_event(
            "progress_state",
            {"nodes": {"sample": {"state": "running", "value": 7, "max": 20}}},
        )
        self.assertEqual(progress["phase"], "sampling")
        self.assertEqual(progress["percent"], 0.35)

        decoding = progress_from_comfy_event("executing", {"node": "decode_video"})
        self.assertEqual(decoding["phase"], "decoding")
        self.assertNotIn("percent", decoding)

    def test_ignores_untruthful_or_irrelevant_updates(self):
        self.assertIsNone(
            progress_from_comfy_event(
                "progress_state",
                {"nodes": {"sample": {"state": "finished", "value": 20, "max": 20}}},
            )
        )
        self.assertIsNone(progress_from_comfy_event("executing", {"node": "noise"}))

    def test_kj_previews_skip_the_noise_frame(self):
        data = {"node_id": "preview", "image": "AAAA", "mime": "video/mp4", "total": 4}
        self.assertIsNone(preview_from_comfy_event("kj_preview_override", {**data, "step": 0}))
        self.assertEqual(
            preview_from_comfy_event("kj_preview_override", {**data, "step": 2}),
            {"data": "AAAA", "mime": "video/mp4", "step": 2, "total": 4},
        )
        self.assertIsNone(
            preview_from_comfy_event("kj_preview_override", {**data, "step": 2, "mime": "text/html"})
        )
        self.assertIsNone(preview_from_comfy_event("executing", {**data, "step": 2}))


if __name__ == "__main__":
    unittest.main()
