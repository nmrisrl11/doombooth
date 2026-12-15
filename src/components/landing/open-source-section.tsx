import { ArrowUpRightIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

const repository = "https://github.com/nmrisrl11/doombooth";

export function OpenSourceSection() {
	return (
		<section
			id="open-source"
			aria-labelledby="open-source-heading"
			className="scroll-mt-16 border-t border-border/55 bg-surface"
		>
			<div className="booth-open-source">
				<div>
					<h2
						id="open-source-heading"
						className="font-display text-4xl leading-tight font-bold tracking-wide text-foreground uppercase sm:text-5xl"
					>
						Open source<span className="text-accent-glow">.</span>
					</h2>
					<p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
						Star DOOMBOOTH on GitHub to support the project, or fork it to build a photo booth for
						your next event.
					</p>
					<div className="mt-6 flex flex-wrap items-center gap-2 sm:gap-4">
						<Button
							asChild
							size="lg"
							className="booth-tactile rounded-full bg-accent-glow px-5 font-semibold text-background hover:bg-green-300"
						>
							<a href={repository} target="_blank" rel="noopener noreferrer">
								<StarIcon aria-hidden="true" className="fill-current" />
								Star on GitHub
							</a>
						</Button>
						<Button
							asChild
							variant="ghost"
							className="h-11 rounded-full px-3 text-muted-foreground hover:text-foreground"
						>
							<a href={`${repository}/fork`} target="_blank" rel="noopener noreferrer">
								Fork the repo
							</a>
						</Button>
					</div>
				</div>
				<div className="booth-open-source-vote">
					<h3 className="text-lg font-bold text-foreground">Enjoyed the booth?</h3>
					<p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
						Help more people find DOOMBOOTH in the App Builders PH directory.
					</p>
					<a
						href="https://appbuildersph.com/apps/doombooth"
						target="_blank"
						rel="noopener noreferrer"
						className="mt-2 inline-flex min-h-11 items-center gap-1.5 rounded-sm text-sm font-semibold text-accent-glow underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
					>
						Upvote on App Builders PH
						<ArrowUpRightIcon aria-hidden="true" className="size-4" />
					</a>
				</div>
			</div>
		</section>
	);
}
