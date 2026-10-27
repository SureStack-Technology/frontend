import React from 'react';
import { X } from 'lucide-react';
import { FaLinkedin } from "react-icons/fa";
import { client } from "../../sanity.js";
import { createImageUrlBuilder } from '@sanity/image-url';
import Modal from './Modal';

const builder = createImageUrlBuilder(client);
function urlFor(source) {
  return builder.image(source)
}

const PortableText = ({ blocks }) => {
  return blocks.map((block, i) => (
    <p key={i} className="leading-relaxed text-slate-600 dark:text-slate-300">
      {block.children.map((child, j) => (
        <span key={j}>
          {child.text}
        </span>
      ))}
    </p>
  ));
};

const TeamMemberModal = ({ member, onClose }) => {

  return (
    <Modal isOpen={!!member} onClose={onClose} labelledBy="team-member-name" className="max-w-2xl">
      {member && (
        <div className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-5">
              {member.image ?
              <img src={urlFor(member.image).width(192).url()} alt={member.name} className="h-20 w-20 rounded-full object-cover" /> :
              <img src={"https://ui-avatars.com/api/?name="+member.name} alt={member.name} className="h-20 w-20 rounded-full object-cover" />}
              <div>
                <h3 id="team-member-name" className="mb-1 text-2xl font-bold text-slate-900 dark:text-white">{member.name}</h3>
                <p className="mb-2 text-lg text-cyan-700 dark:text-cyan-300">{member.role}</p>
                <p className="text-slate-600 dark:text-slate-300">{member.education}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile"
              className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>

          <div className="mb-6">
            <h4 className="mb-3 font-semibold text-slate-900 dark:text-white">Experience</h4>
            <p className="text-slate-600 dark:text-slate-300">{member.experience}</p>
          </div>

          <div className="mb-6">
            {member.bio && (
              <div>
                <h4 className="mb-3 font-semibold text-slate-900 dark:text-white">Key Highlights</h4>
                <PortableText blocks={member.bio} />
              </div>
            )}
          </div>

          {member.linkedIn && (
            <a href={member.linkedIn} target='_blank' rel="noopener noreferrer" className="inline-flex items-center text-cyan-700 hover:text-cyan-800 dark:text-cyan-300 dark:hover:text-cyan-200">
              <FaLinkedin className="mr-2 h-5 w-5" aria-hidden="true" />
              View LinkedIn Profile
            </a>
          )}
        </div>
      )}
    </Modal>
  );
};

export default TeamMemberModal;
