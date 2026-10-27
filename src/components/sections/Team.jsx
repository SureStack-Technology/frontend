import React, { useState, useEffect } from 'react';
import TeamMemberModal from '../common/TeamMemberModal';
import { client } from "../../sanity.js";
import { createImageUrlBuilder } from '@sanity/image-url';
import useLanguageStore from '../../stores/useLanguageStore';

const builder = createImageUrlBuilder(client);
function urlFor(source) {
  return builder.image(source)
}

// Modularized team member card
const TeamMemberCard = ({ member, onClick, viewLabel }) => {

  const [isHovered, setIsHovered] = useState(false);

  const openProfile = () => onClick(member);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={openProfile}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openProfile();
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="panel cursor-pointer overflow-hidden transition-colors hover:border-cyan-500/70 dark:hover:border-cyan-400/70"
    >
        <div className="relative h-64 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            {/* Default Image */}
            {member.image ? (
                <img src={urlFor(member.image).width(640).url()}
                     alt={member.name}
                     loading="lazy"
                     className={`absolute inset-x-0 m-auto h-full w-full object-contain transition-opacity duration-500 ${
                        isHovered && member.alt_image ? 'opacity-0' : 'opacity-100'
                     }`}
                />
            ) : (
                <img src={"https://ui-avatars.com/api/?name="+member.name}
                    alt={member.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover"
                />
            )}

            {/* Hover Image */}
            {member.alt_image && (
                <img src={urlFor(member.alt_image).width(640).url()}
                     alt=""
                     loading="lazy"
                     className={`absolute inset-x-0 m-auto h-full w-full object-contain transition-opacity duration-500 ${
                        isHovered ? 'opacity-100' : 'opacity-0'
                     }`}
                />
            )}
        </div>
        <div className="p-6">
            <h3 className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{member.name}</h3>
            <p className="mb-3 text-cyan-700 dark:text-cyan-300">{member.role}</p>
            <p className="mb-4 font-subheading text-lg text-slate-600 dark:text-slate-300">{member.education}</p>
            <span className="text-sm font-semibold text-cyan-700 dark:text-cyan-300">
                {viewLabel} →
            </span>
        </div>
    </div>
  );
};


const TEAM_QUERY = `*[_type == "author"]|order(sequence asc)`;
const options = { next: { revalidate: 30 } };

const Team = () => {

    const { t } = useLanguageStore();
    const [selectedMember, setSelectedMember] = useState(null);

    const [postData, setPost] = useState([]);

    useEffect(() => {
        client
            .fetch(TEAM_QUERY, {}, options)
            .then((data) => setPost(data))
            .catch(console.error);
    }, []);

  return (
    <section id="team" className="py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-16 text-center">
          <h2 className="mb-4 text-3xl font-bold text-slate-900 sm:text-4xl dark:text-white">
            {t('team.heading')}
          </h2>
          <p className="mx-auto max-w-2xl text-xl font-subheading text-slate-600 dark:text-slate-300">
            {t('team.sub')}
          </p>
        </div>

        <div className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-3">
          {postData.map((member, index) => (
            <TeamMemberCard key={index} member={member} onClick={setSelectedMember} viewLabel={t('team.view_profile')} />
          ))}
        </div>

        {/* Modal is conditionally rendered using the new component */}
        <TeamMemberModal member={selectedMember} onClose={() => setSelectedMember(null)} />
      </div>
    </section>
  );
};

export default Team;
