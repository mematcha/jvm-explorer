ALTER TABLE snippets DROP CONSTRAINT IF EXISTS snippets_user_id_fkey;
ALTER TABLE snippets ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE snippets ADD COLUMN IF NOT EXISTS share_id VARCHAR(16);
CREATE UNIQUE INDEX IF NOT EXISTS idx_snippets_share_id ON snippets(share_id);
