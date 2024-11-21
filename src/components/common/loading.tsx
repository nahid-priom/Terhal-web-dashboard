"use client";
export function Spinner() {
    return (
        <div className="spinner">
            <div className="loading-circle"></div>
            <style jsx>{`
				.spinner {
					display: flex;
					justify-content: center;
					align-items: center;
					height: 100%;
					width: 100%;
				}
				.loading-circle {
					border: 4px solid rgba(0, 0, 0, 0.1);
					border-left-color: #000;
					border-radius: 50%;
					width: 40px;
					height: 40px;
					animation: spin 1s linear infinite;
				}
				@keyframes spin {
					0% {
						transform: rotate(0deg);
					}
					100% {
						transform: rotate(360deg);
					}
				}
			`}</style>
        </div>
    );
}