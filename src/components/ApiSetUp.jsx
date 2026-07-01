import React from "react";

const ApiSetUp = ({ apiKeyInput, setApiKeyInput, onSubmit }) => {
	return (
		<div className="bg-neutral-900 h-screen">
			<div className="max-w-6xl mx-auto py-32">
				<h2 className="text-4xl text-white font-semibold montserrat">
					Welcome to BikeMatch
				</h2>
				<p className="text-lg montserrat font-light text-white">
					Ai powered bike recommendations for every rider
				</p>
				<form onSubmit={onSubmit}>
					<p className="text-lg montserrat font-light text-white">
						Get your Api Key
					</p>
					<p className="text-lg montserrat font-light text-white underline">
						<a
							href="https://console.groq.com/keys"
							target="_blank"
							rel="noreferrer">
							Groq Console
						</a>
					</p>
					<br />
					<br />
					<input
						value={apiKeyInput}
						onChange={(e) => setApiKeyInput(e.target.value)}
						className="bg-white p-4 w-full rounded-full montserrat"
						type="text"
						placeholder="Enter your Api Key please"></input>
					<button
						type="submit"
						className="bg-white text-black px-4 py-2 rounded-full my-6 montserrat">
						Submit
					</button>
				</form>
			</div>
		</div>
	);
};

export default ApiSetUp;
