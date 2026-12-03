"""Check recovery validation, with an optional end-to-end fault in a temporary database."""
import os
import unittest
from pathlib import Path
from unittest.mock import patch

import restore_drill as drill


class RecoveryChecks(unittest.TestCase):
    def test_missing_changed_or_extra_data_fails(self) -> None:
        source = {"history": ("r", 2, "original")}
        for restored in ({}, {"history": ("r", 2, "different")}, {**source, "extra": ("r", 0, "empty")}):
            with self.subTest(restored=restored), self.assertRaisesRegex(RuntimeError, "Recovery mismatch"):
                drill.compare(source, restored)

    def test_empty_manifest_fails(self) -> None:
        with patch.object(drill, "run", return_value=""), self.assertRaisesRegex(RuntimeError, "Incomplete"):
            drill.manifest({})

    def test_matching_empty_databases_cannot_pass(self) -> None:
        with self.assertRaisesRegex(RuntimeError, "mismatch"):
            drill.check_values({})

    @unittest.skipUnless(os.getenv("RUN_RESTORE_DRILL") == "1", "Requires local PostgreSQL binaries")
    def test_changed_target_is_rejected_and_cleaned_up(self) -> None:
        """Changing just one cell should fail the full comparison even when all counts match."""
        original = drill.manifest
        folders = []

        def alter_target(db: dict) -> dict:
            folder = Path(db["PGHOST"])
            folders.append(folder)
            if folder.name == "target":
                drill.run(db, *drill.PSQL, "-c",
                          "UPDATE src_course.project SET description='changed' WHERE project_ref='drill'")
            return original(db)

        with patch.object(drill, "manifest", side_effect=alter_target):
            with self.assertRaisesRegex(RuntimeError, "Recovery mismatch in src_course.project"):
                drill.main()
        self.assertEqual(len(folders), 2)
        self.assertTrue(all(not folder.exists() for folder in folders))


if __name__ == "__main__":
    unittest.main()
