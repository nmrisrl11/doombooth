import { GitForkIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const repository = "https://github.com/nmrisrl11/doombooth";

export function OpenSourceSection() {
	return (
		<section
			id="open-source"
			aria-labelledby="open-source-heading"
			className="scroll-mt-16 border-t border-border/55 bg-surface"
		>
			<div className="mx-auto flex max-w-6xl flex-col gap-7 px-4 py-12 sm:px-6 sm:py-16 lg:flex-row lg:items-center lg:justify-between">
				<div className="max-w-xl">
					<h2
						id="open-source-heading"
						className="font-display text-4xl leading-tight font-bold tracking-wide text-foreground uppercase sm:text-5xl"
					>
						The booth is open source<span className="text-accent-glow">.</span>
					</h2>
					<p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
						Like the booth? Give it a star on GitHub. Want to make it yours? Fork the MIT-licensed
						code and build a custom photo strip for your next event.
					</p>
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<Button
						asChild
						size="lg"
						className="booth-tactile bg-accent-glow font-semibold text-background hover:bg-green-300"
					>
						<a href={repository} target="_blank" rel="noopener noreferrer">
							<StarIcon aria-hidden="true" />
							Star on GitHub
						</a>
					</Button>
					<Button asChild size="lg" variant="outline" className="booth-tactile">
						<a href={`${repository}/fork`} target="_blank" rel="noopener noreferrer">
							<GitForkIcon aria-hidden="true" />
							Fork repo
						</a>
					</Button>
				</div>
			</div>
		</section>
	);
}
