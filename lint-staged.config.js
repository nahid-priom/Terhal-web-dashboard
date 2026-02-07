module.exports = {
	// Type-check runs in pre-commit (no file list) to avoid TS5042
	// No-op for staged .ts/.tsx so config is not empty; add e.g. "eslint --fix" if desired
	"**/*.ts?(x)": ["node -e \"process.exit(0)\""],
};
