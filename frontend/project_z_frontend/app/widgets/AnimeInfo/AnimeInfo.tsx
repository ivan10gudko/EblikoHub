import { AnimeStat, Genres, Synopsis, Title, Trailer, type Anime } from "~/entities/title";
import { AnimePlayer } from "~/features/animePlayer";

//TODO можна додати компонент зі статистикою друзів( оцінки , хто дивився) пізніше
interface Props{
    data: Anime
}
const AnimeInfo : React.FC<Props> = ({data}) => {
    return (
    <div className="w-full font-light mt-10 sm:mt-0">
        <Title originalTitle={data.title ?? ""}>{data.title_english ?? data.title }</Title>
        <AnimeStat
            year={data?.year}
            studio={data.studios[0]?.name}
            duration={data.episodes && data.episodes !== 1 ? `${data.episodes} ep, ${data.duration?.replace("per ep","")} ` : data.duration}
            rating={data.score}
            scored_by={data.scored_by}
            />
        <Genres genres={[...data.genres,...data.themes]} />
        <Synopsis synopsis={data.synopsis}/>
        <Trailer url={data.trailer.embed_url} />
        <AnimePlayer anime={data} />
    </div> );
}
export default AnimeInfo;