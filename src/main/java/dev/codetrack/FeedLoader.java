package dev.codetrack;

import java.io.IOException;
import java.util.List;

@FunctionalInterface
interface FeedLoader {
    List<Contest> load(String platform) throws IOException, InterruptedException;
}
