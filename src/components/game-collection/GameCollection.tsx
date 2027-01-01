import { useState } from 'react';
import './GameCollection.css';
import * as gameCollectionDataJson from '../../data/game-collection-data.json';
import { getPhysicalGameType } from '../../utils/get-physical-game-type';
import { CollapsibleConsoleButton } from './collapsible-console-button/CollapsibleConsoleButton';
import { getGameBoxType } from '../../utils/get-game-box-type';
import { NoGamesWarning } from './no-games-warning/NoGamesWarning';
import { GameInfo } from './game-info/GameInfo';
import { getConsoleImageDimensions } from '../../utils/get-console-image-width';
import { CloseButton, SegmentedControl, TextInput } from '@mantine/core';
import { CiSearch as SearchIcon } from "react-icons/ci";

type GameCollectionProps = {};

export type FilterValues = 'all-games' | 'owned-games' | 'unowned-games';

interface Game {
    title: string;
    filePath: string;
    hasGame: boolean;
    hasCase: boolean;
    hasManual?: boolean;
    hasPlayed: boolean;
    hasGlb: boolean;
    hasContentsPic: boolean;
    releaseDate: string;
}

interface Console {
    name: string;
    image: string;
    releaseDate: string;
    games: Game[];
}

export const GameCollection: React.FC<GameCollectionProps> = () => {
    const [filterValue, setFilterValue] = useState<FilterValues>('all-games');
    const [openIndices, setOpenIndices] = useState<number[]>([]);
    const [query, setQuery] = useState('');

    const gameData: { consoles: Console[] } = gameCollectionDataJson;

    const addOpenIndex = (index: number) => {
        if (!openIndices.includes(index)) {
            setOpenIndices(openIndices.concat([index]));
        }
    }

    const removeOpenIndex = (index: number) => {
        if (openIndices.includes(index)) {
            setOpenIndices(openIndices.filter((i) => i !== index));
        }
    }

    const search = query.trim().toLowerCase();
    const isSearching = search.length > 2;

    const matchesFilter = (game: Game) =>
        filterValue === 'all-games' || (filterValue === 'owned-games' ? game.hasGame : !game.hasGame);

    const consoles = gameData.consoles.map((console) => ({
        ...console,
        games: console.games.filter(matchesFilter),
    }));

    const results = consoles
        .map((console) => ({
            ...console,
            games: console.games.filter((game) => game.title.toLowerCase().includes(search))
        }))
        .filter((console) => console.games.length > 0);

    const renderGame = (game: Game, consoleName: string, isVeryLastGame: boolean) => (
        <GameInfo
            key={game.filePath}
            text={game.title}
            filePath={game.filePath}
            gameReleaseDate={game.releaseDate}
            physicalGameType={getPhysicalGameType(consoleName)}
            boxType={getGameBoxType(consoleName)}
            isVeryLastGame={isVeryLastGame}
            hasGlb={game.hasGlb}
            hasContentsPic={game.hasContentsPic}
            gameImageWidth={getConsoleImageDimensions(consoleName)}
            chipInfo={{
                hasGame: game.hasGame,
                hasBox: game.hasCase,
                hasManual: game.hasManual,
                hasPlayed: game.hasPlayed,
            }}
        />
    );

    return (
        <div className="background">
            <div className="jacobs-games">
                <img className="jacobs-games-image" src="/images/jacobs-games.png" alt="Jacob's Games" />
            </div>
            <div className="filters-container">
                <TextInput
                    className="search-input"
                    placeholder="Search games"
                    aria-label="Search games"
                    value={query}
                    onChange={(event) => setQuery(event.currentTarget.value)}
                    leftSection={<SearchIcon size={16} />}
                    rightSection={query && <CloseButton aria-label="Clear search" onClick={() => setQuery('')} />}
                    styles={{ input: { fontSize: '16px', paddingBottom: 2 } }}
                />
                <SegmentedControl
                    value={filterValue}
                    onChange={(value) => setFilterValue(value as FilterValues)}
                    color="#2e7d32"
                    data={[
                        { label: 'All Games', value: 'all-games' },
                        { label: 'Owned', value: 'owned-games' },
                        { label: 'Unowned', value: 'unowned-games' },
                    ]}
                />
            </div>
            <nav className="game-collection">
                {!isSearching && consoles.map((gameConsole, index) => {
                    const isLast = index === consoles.length - 1;

                    return (
                        <div key={gameConsole.name}>
                            <CollapsibleConsoleButton
                                consoleIndex={index}
                                consoleName={gameConsole.name}
                                consoleImage={gameConsole.image}
                                consoleReleaseDate={gameConsole.releaseDate}
                                top={index === 0}
                                bottom={isLast}
                                addOpenIndex={addOpenIndex}
                                removeOpenIndex={removeOpenIndex}
                                openIndices={openIndices}
                                Warning={<NoGamesWarning filter={filterValue} isLast={isLast} />}
                            >
                                {gameConsole.games.map((game, gameIndex) =>
                                    renderGame(game, gameConsole.name, isLast && gameIndex === gameConsole.games.length - 1)
                                )}
                            </CollapsibleConsoleButton>
                        </div>
                    );
                })}

                {isSearching && results.map((gameConsole, index) => (
                    <section key={gameConsole.name}>
                        <div className="search-console-header">
                            <span>{gameConsole.name}</span>
                            <span>{gameConsole.games.length} found</span>
                        </div>
                        {gameConsole.games.map((game, gameIndex) =>
                            renderGame(game, gameConsole.name,
                                index === results.length - 1 && gameIndex === gameConsole.games.length - 1)
                        )}
                    </section>
                ))}

                {isSearching && results.length === 0 && (
                    <div className="search-empty">No games match “{query.trim()}”</div>
                )}
            </nav>
        </div>
    );
};